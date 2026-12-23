import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loadCombat, saveCombat, updateSheet } from "@/lib/combat/combatSync";
import type { EffectUndoMeta } from "@/lib/combat/applyCombatEffect";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const log = await prisma.diceLog.findUnique({ where: { id } });
    if (!log) {
      return NextResponse.json({ error: "Rolagem não encontrada." }, { status: 404 });
    }
    if (!log.effectMeta) {
      return NextResponse.json(
        { error: "Esta rolagem não possui efeito automático para desfazer." },
        { status: 400 }
      );
    }

    const meta = JSON.parse(log.effectMeta) as EffectUndoMeta;
    if (meta.undone) {
      return NextResponse.json(
        { error: "Este efeito já foi desfeito anteriormente." },
        { status: 409 }
      );
    }

    const campaignId = log.campaignId;
    if (!campaignId) {
      return NextResponse.json({ error: "Campanha não vinculada." }, { status: 400 });
    }

    // 1. Reverte na ficha SQLite (e emite CHARACTER_UPDATE via updateSheet)
    if (meta.characterId) {
      await updateSheet(campaignId, meta.characterId, (sheet) => {
        sheet.hp.current = meta.prevHp;
        sheet.hp.temp = meta.prevTempHp;
        return true;
      });
    }

    // 2. Se foi invocação, restaura status/PV/ativo na ficha do dono
    if (meta.invocation) {
      const invMeta = meta.invocation;
      await updateSheet(campaignId, invMeta.ownerCharacterId, (sheet) => {
        const inv = sheet.invocations.find((i) => i.id === invMeta.invocationId);
        if (!inv) return false;
        inv.hpCurrent = invMeta.prevHpCurrent;
        if (invMeta.prevIsActive !== undefined) inv.isActive = invMeta.prevIsActive;
        if (invMeta.prevStatus !== undefined) inv.status = invMeta.prevStatus;
        if (invMeta.prevFreeReturn !== undefined) inv.freeReturn = invMeta.prevFreeReturn;
        if (invMeta.prevReturnsAtHalf !== undefined) inv.returnsAtHalf = invMeta.prevReturnsAtHalf;
        return true;
      });
    }

    // 3. Reverte no combate ativo (e emite INITIATIVE_UPDATE via saveCombat)
    if (!meta.isSelf) {
      const combat = await loadCombat(campaignId);
      if (combat) {
        if (meta.removedParticipant) {
          const exists = combat.participants.some((p) => p.id === meta.removedParticipant!.id);
          if (!exists) {
            const insertAt = Math.max(
              0,
              Math.min(meta.removedIndex ?? combat.participants.length, combat.participants.length)
            );
            combat.participants.splice(insertAt, 0, meta.removedParticipant);
          }
        } else {
          const idx = combat.participants.findIndex((p) => p.id === meta.targetId);
          if (idx !== -1) {
            combat.participants[idx] = {
              ...combat.participants[idx],
              currentHp: meta.prevHp,
              tempHp: meta.prevTempHp,
            };
          }
        }
        await saveCombat(campaignId, combat);
      }
    }

    // 4. Marca efeito como desfeito no histórico
    const updatedMeta: EffectUndoMeta = { ...meta, undone: true };
    await prisma.diceLog.update({
      where: { id },
      data: { effectMeta: JSON.stringify(updatedMeta) },
    });

    return NextResponse.json({
      success: true,
      targetName: meta.targetName,
      prevHp: meta.prevHp,
      prevTempHp: meta.prevTempHp,
    });
  } catch (err) {
    console.error("Erro ao desfazer efeito da rolagem:", err);
    return NextResponse.json({ error: "Erro interno ao desfazer efeito." }, { status: 500 });
  }
}
