import { prisma } from "@/lib/prisma";
import { CombatParticipant } from "@/core/initiative/initiativeTypes";
import { loadCombat, saveCombat, updateSheet } from "./combatSync";

// ────────────────────────────────────────────
// Aplicação automática de Dano / Cura / PV Temporário em um alvo do combate
// ────────────────────────────────────────────

export type CombatEffectMode = "damage" | "heal" | "tempHp";

export interface CombatEffectInput {
  targetId: string;
  targetName?: string;
  amount: number;
  mode?: CombatEffectMode;
}

export interface EffectUndoMeta {
  prevHp: number;
  prevTempHp: number;
  maxHp: number;
  targetId: string;
  targetName: string;
  characterId?: string | null;
  isSelf: boolean;
  kind: CombatEffectMode;
  undone: boolean;
  removedParticipant?: CombatParticipant;
  removedIndex?: number;
  invocation?: {
    ownerCharacterId: string;
    invocationId: string;
    prevHpCurrent: number;
    prevIsActive?: boolean;
    prevStatus?: "DISMISSED" | "ACTIVE" | "EXORCISED";
    prevFreeReturn?: boolean;
    prevReturnsAtHalf?: boolean;
  };
}

export interface CombatEffectResult {
  targetName: string;
  mode: CombatEffectMode;
  /** Valor efetivo (dano após PV temp., cura limitada ao máximo etc.) */
  amount: number;
  absorbedByTemp: number;
  newHp: number;
  maxHp: number;
  /** Shikigami/Marionete que caiu: dissipada (0 PV) ou exorcizada (dano excedente > PV máx.) */
  invocationStatus?: "dissipada" | "exorcizada";
  /** Snapshot para ↶ Desfazer */
  undoMeta?: EffectUndoMeta;
  /** ID do DiceLog (preenchido em POST /api/rolls) */
  rollId?: string;
}

interface HpState {
  current: number;
  max: number;
  temp: number;
}

function computeEffect(hp: HpState, amount: number, mode: CombatEffectMode) {
  const next = { ...hp };
  let absorbed = 0;
  let effective = 0;
  let overflow = 0;

  if (mode === "damage") {
    absorbed = Math.min(next.temp, amount);
    next.temp -= absorbed;
    const remaining = amount - absorbed;
    overflow = Math.max(0, remaining - next.current);
    effective = Math.min(remaining, next.current);
    next.current = Math.max(0, next.current - remaining);
  } else if (mode === "heal") {
    effective = Math.max(0, Math.min(next.max, next.current + amount) - next.current);
    next.current += effective;
  } else {
    // PV temporários não acumulam: fica o maior valor
    effective = Math.max(0, amount - next.temp);
    next.temp = Math.max(next.temp, amount);
  }

  return { next, absorbed, effective, overflow };
}

export async function applyCombatEffect(
  campaignId: string,
  input: CombatEffectInput
): Promise<CombatEffectResult | null> {
  const mode = input.mode ?? "damage";
  const amount = Math.max(0, Math.floor(input.amount));
  if (amount <= 0) return null;

  // Cura / PV temporário direto na ficha do personagem (fora do tracker ou "self:<id>")
  if (input.targetId.startsWith("self:") && (mode === "heal" || mode === "tempHp")) {
    const charId = input.targetId.slice(5);
    if (!charId) return null;
    const char = await prisma.character.findUnique({ where: { id: charId }, select: { name: true } });
    if (!char) return null;
    let applied: ReturnType<typeof computeEffect> | null = null;
    let prevHpState: HpState | null = null;
    await updateSheet(campaignId, charId, (sheet, adapters) => {
      const stats = adapters.extractCombatStats(sheet);
      const hp: HpState = { current: stats.currentHp, max: stats.maxHp, temp: stats.tempHp };
      prevHpState = hp;
      applied = computeEffect(hp, amount, mode);
      return adapters.applyCombatDelta(sheet, {
        currentHp: applied.next.current,
        tempHp: applied.next.temp,
      });
    });
    if (!applied || !prevHpState) return null;
    const res = applied as ReturnType<typeof computeEffect>;
    const prev = prevHpState as HpState;
    return {
      targetName: char.name,
      mode,
      amount: res.effective,
      absorbedByTemp: res.absorbed,
      newHp: res.next.current,
      maxHp: res.next.max,
      undoMeta: {
        prevHp: prev.current,
        prevTempHp: prev.temp,
        maxHp: prev.max,
        targetId: input.targetId,
        targetName: char.name,
        characterId: charId,
        isSelf: true,
        kind: mode,
        undone: false,
      },
    };
  }

  const combat = await loadCombat(campaignId);
  if (!combat) return null;

  let idx = combat.participants.findIndex((p) => p.id === input.targetId);
  if (idx === -1 && input.targetName) {
    const targetNameLower = input.targetName.toLowerCase();
    idx = combat.participants.findIndex((p) => p.name.toLowerCase() === targetNameLower);
  }
  if (idx === -1) return null;
  const target: CombatParticipant = combat.participants[idx];

  // PCs/NPCs com ficha: a ficha é a fonte da verdade para PV e PV temporários
  let hp: HpState = { current: target.currentHp, max: target.maxHp, temp: target.tempHp ?? 0 };
  let prevHp: HpState = { ...hp };
  let result: ReturnType<typeof computeEffect> | null = null;

  if (target.characterId) {
    await updateSheet(campaignId, target.characterId, (sheet, adapters) => {
      const stats = adapters.extractCombatStats(sheet);
      hp = { current: stats.currentHp, max: stats.maxHp, temp: stats.tempHp };
      prevHp = { ...hp };
      result = computeEffect(hp, amount, mode);
      return adapters.applyCombatDelta(sheet, {
        currentHp: result.next.current,
        tempHp: result.next.temp,
      });
    });
  }
  if (!result) result = computeEffect(hp, amount, mode);
  const { next, absorbed, effective, overflow } = result;

  let invocationStatus: CombatEffectResult["invocationStatus"];

  if (target.invocation && mode === "damage" && next.current <= 0) {
    // Livro Base p.257: 0 PV → dissipada; dano excedente maior que o máximo → exorcizada
    invocationStatus = overflow > hp.max ? "exorcizada" : "dissipada";
  }

  let invocationUndo: EffectUndoMeta["invocation"];
  if (target.invocation) {
    const { ownerCharacterId, invocationId } = target.invocation;
    await updateSheet(campaignId, ownerCharacterId, (sheet, adapters) => {
      if (!adapters.getInvocationSnapshot || !adapters.applyInvocationDelta) return false;
      const snap = adapters.getInvocationSnapshot(sheet, invocationId);
      if (!snap) return false;
      invocationUndo = {
        ownerCharacterId,
        invocationId,
        prevHpCurrent: snap.hpCurrent,
        prevIsActive: snap.isActive,
        prevStatus: snap.status,
        prevFreeReturn: snap.freeReturn,
        prevReturnsAtHalf: snap.returnsAtHalf,
      };
      return adapters.applyInvocationDelta(sheet, {
        invocationId,
        hpCurrent: next.current,
        ...(invocationStatus
          ? {
              isActive: false,
              freeReturn: false,
              status: invocationStatus === "exorcizada" ? "EXORCISED" : "DISMISSED",
              returnsAtHalf: invocationStatus !== "exorcizada",
            }
          : {}),
      });
    });
  }

  const undoMeta: EffectUndoMeta = {
    prevHp: prevHp.current,
    prevTempHp: prevHp.temp,
    maxHp: prevHp.max,
    targetId: target.id,
    targetName: target.name,
    characterId: target.characterId ?? null,
    isSelf: false,
    kind: mode,
    undone: false,
    ...(invocationStatus ? { removedParticipant: { ...target }, removedIndex: idx } : {}),
    ...(invocationUndo ? { invocation: invocationUndo } : {}),
  };

  if (invocationStatus) {
    // Invocação sai de campo: remove do combate mantendo o turno atual coerente
    combat.participants.splice(idx, 1);
    if (idx < combat.currentTurnIndex) combat.currentTurnIndex -= 1;
    if (combat.currentTurnIndex >= combat.participants.length) combat.currentTurnIndex = 0;
  } else {
    combat.participants[idx] = { ...target, currentHp: next.current, tempHp: next.temp, maxHp: hp.max };
  }

  await saveCombat(campaignId, combat);

  return {
    targetName: target.name,
    mode,
    amount: effective,
    absorbedByTemp: absorbed,
    newHp: next.current,
    maxHp: hp.max,
    invocationStatus,
    undoMeta,
  };
}
