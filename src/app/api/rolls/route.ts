import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { syncBus } from "@/core/sync/eventEmitter";
import { SyncEvent, DiceRollEventData } from "@/core/sync/syncTypes";
import { generateId } from "@/lib/id";
import { applyCombatEffect, CombatEffectInput, CombatEffectResult } from "@/lib/combat/applyCombatEffect";
import { loadCombat, saveCombat } from "@/lib/combat/combatSync";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const campaignId = searchParams.get("campaignId");
    const characterId = searchParams.get("characterId");
    const sessionId = searchParams.get("sessionId");
    const limit = Math.min(100, parseInt(searchParams.get("limit") || "50", 10));

    const where: { campaignId?: string; characterId?: string; sessionId?: string } = {};
    if (campaignId) where.campaignId = campaignId;
    if (characterId) where.characterId = characterId;

    let activeSessionId: string | null = null;
    if (campaignId) {
      const activeSession = await prisma.session.findFirst({
        where: { campaignId, status: "ACTIVE" },
        select: { id: true },
      });
      activeSessionId = activeSession?.id || null;
    }

    if (sessionId && sessionId !== "all") {
      where.sessionId = sessionId;
    } else if (!sessionId && activeSessionId) {
      where.sessionId = activeSessionId;
    }

    const rolls = await prisma.diceLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ rolls, activeSessionId });
  } catch (error) {
    console.error("Erro ao buscar rolagens:", error);
    return NextResponse.json(
      { error: "Erro ao buscar histórico de rolagens." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      mode,
      kind,
      campaignId,
      characterId,
      roller,
      formula,
      rawRoll,
      modifier,
      total,
      label,
      isCritical,
      isFumble,
      showOnTv = true,
      targetName,
      targetDefense,
      isHit,
      applyDamageToTarget, // legado: { targetId, damage }
      combatEffect, // { targetId, amount, mode: "damage" | "heal" | "tempHp" }
    } = body;

    if (!mode || !roller || !formula || total === undefined) {
      return NextResponse.json(
        { error: "Campos obrigatórios ausentes para registrar rolagem." },
        { status: 400 }
      );
    }

    let activeSessionId: string | null = null;
    if (campaignId) {
      const active = await prisma.session.findFirst({
        where: { campaignId: String(campaignId), status: "ACTIVE" },
        select: { id: true },
      });
      activeSessionId = active?.id || null;
    }

    const log = await prisma.diceLog.create({
      data: {
        mode: String(mode),
        campaignId: campaignId ? String(campaignId) : null,
        sessionId: activeSessionId,
        characterId: characterId ? String(characterId) : null,
        roller: String(roller),
        formula: String(formula),
        rawRoll: typeof rawRoll === "string" ? rawRoll : JSON.stringify(rawRoll),
        modifier: parseInt(modifier, 10) || 0,
        total: parseInt(total, 10) || 0,
        label: label ? String(label) : null,
        isCritical: Boolean(isCritical),
        isFumble: Boolean(isFumble),
      },
    });

    // 1. Dano / Cura / PV temporário automático no alvo do combate ativo
    const effectInput: CombatEffectInput | null = combatEffect?.targetId
      ? {
          targetId: String(combatEffect.targetId),
          targetName: combatEffect.targetName ? String(combatEffect.targetName) : targetName ? String(targetName) : undefined,
          amount: Number(combatEffect.amount) || 0,
          mode: combatEffect.mode,
        }
      : applyDamageToTarget?.targetId
        ? { targetId: String(applyDamageToTarget.targetId), amount: Number(applyDamageToTarget.damage) || 0, mode: "damage" }
        : null;

    let effect: CombatEffectResult | null = null;
    let savedLog = log;
    if (campaignId && effectInput && effectInput.amount > 0) {
      try {
        effect = await applyCombatEffect(String(campaignId), effectInput);
        if (effect?.undoMeta) {
          const metaJson = JSON.stringify(effect.undoMeta);
          savedLog = await prisma.diceLog.update({
            where: { id: log.id },
            data: { effectMeta: metaJson },
          });
          effect = { ...effect, rollId: log.id };
        }
      } catch (effErr) {
        console.warn("Erro ao aplicar efeito automático no combate:", effErr);
      }
    }

    // 2. Dispara notificação no Telão e SSE
    if (showOnTv && campaignId) {
      const syncEvent: SyncEvent<DiceRollEventData> = {
        id: generateId("roll"),
        type: "DICE_ROLL",
        campaignId,
        payload: {
          roller: log.roller,
          formula: log.formula,
          rawRoll: log.rawRoll,
          modifier: log.modifier,
          total: log.total,
          label: log.label,
          isCritical: log.isCritical,
          isFumble: log.isFumble,
          mode: log.mode,
          kind: kind ? String(kind) as DiceRollEventData["kind"] : undefined,
          targetName: effect?.targetName ?? (targetName ? String(targetName) : undefined),
          targetDefense: targetDefense !== undefined ? Number(targetDefense) : undefined,
          isHit: isHit !== undefined ? Boolean(isHit) : undefined,
          appliedDamage: effect?.mode === "damage" ? effect.amount + effect.absorbedByTemp : undefined,
          appliedHealing: effect?.mode === "heal" ? effect.amount : undefined,
          appliedTempHp: effect?.mode === "tempHp" ? effect.amount : undefined,
          invocationStatus: effect?.invocationStatus,
        },
        timestamp: Date.now(),
      };

      syncBus.emit(`campaign:${campaignId}`, syncEvent);
    }

    // 3. Iniciativa Automática: se a rolagem for de iniciativa e houver combate ativo na campanha
    if (campaignId && label && String(label).toLowerCase().includes("iniciativa")) {
      try {
        const combatState = await loadCombat(String(campaignId));
        if (combatState) {
          let found = false;
          const rollTotal = parseInt(String(total), 10) || 0;

          combatState.participants = combatState.participants.map((p) => {
            const matchesId = characterId && p.characterId === String(characterId);
            const matchesName = roller && p.name.toLowerCase() === String(roller).toLowerCase();
            if (matchesId || matchesName) {
              found = true;
              return { ...p, initiative: rollTotal, initiativeRolled: true };
            }
            return p;
          });

          if (found) {
            combatState.participants.sort((a, b) => {
              if (b.initiative !== a.initiative) return b.initiative - a.initiative;
              return (b.initiativeBonus || 0) - (a.initiativeBonus || 0);
            });
            await saveCombat(String(campaignId), combatState);
          }
        }
      } catch (initErr) {
        console.warn("Erro ao sincronizar iniciativa automática:", initErr);
      }
    }

    return NextResponse.json({ roll: savedLog, effect }, { status: 201 });
  } catch (error) {
    console.error("Erro ao registrar rolagem:", error);
    return NextResponse.json(
      { error: "Erro interno ao salvar rolagem." },
      { status: 500 }
    );
  }
}
