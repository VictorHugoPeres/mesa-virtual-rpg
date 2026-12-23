import type { CombatParticipant, CombatState } from "@/core/initiative/initiativeTypes";
import { generateId } from "@/lib/id";

interface CombatSyncTarget {
  id: string;
  name: string;
  grade: string;
  hpMax: number;
  ca: number;
  avatarUrl?: string;
}

async function fetchCombat(campaignId: string): Promise<CombatState | null> {
  const res = await fetch(`/api/campaigns/${campaignId}/combat`);
  if (!res.ok) return null;
  const json = await res.json();
  return (json.combatState as CombatState) ?? null;
}

async function postCombat(campaignId: string, combatState: CombatState) {
  await fetch(`/api/campaigns/${campaignId}/combat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ combatState }),
  });
}

/**
 * Insere a invocação no combate ativo logo após o turno do dono (herdando sua iniciativa).
 * Retorna true se havia combate ativo e a invocação foi inserida.
 */
export async function addInvocationToCombat(
  campaignId: string | undefined,
  ownerCharacterId: string | undefined,
  ownerName: string,
  inv: CombatSyncTarget,
  hpCurrent: number
): Promise<boolean> {
  if (!campaignId || !ownerCharacterId) return false;
  const combat = await fetchCombat(campaignId);
  if (!combat || !combat.isActive || combat.participants.length === 0) return false;

  const ownerIdx = combat.participants.findIndex((p) => p.characterId === ownerCharacterId);
  const ownerP = ownerIdx >= 0 ? combat.participants[ownerIdx] : null;

  const participant: CombatParticipant = {
    id: generateId("inv"),
    name: inv.name,
    type: "NPC",
    invocation: { ownerCharacterId, invocationId: inv.id },
    initiative: ownerP?.initiative ?? 10,
    initiativeBonus: ownerP?.initiativeBonus ?? 0,
    initiativeRolled: ownerP?.initiativeRolled ?? true,
    maxHp: inv.hpMax,
    currentHp: hpCurrent,
    defense: inv.ca,
    conditions: [],
    isVisible: true,
    avatarUrl: inv.avatarUrl || null,
    notes: `Invocação de ${ownerName} (${inv.grade})`,
  };

  const participants = combat.participants.filter(
    (p) => !(p.invocation?.ownerCharacterId === ownerCharacterId && p.invocation?.invocationId === inv.id)
  );
  const newOwnerIdx = participants.findIndex((p) => p.characterId === ownerCharacterId);
  const insertAt = newOwnerIdx >= 0 ? newOwnerIdx + 1 : participants.length;
  participants.splice(insertAt, 0, participant);

  const turnShift = insertAt <= combat.currentTurnIndex ? 1 : 0;
  await postCombat(campaignId, {
    ...combat,
    participants,
    currentTurnIndex: combat.currentTurnIndex + turnShift,
  });
  return true;
}

/**
 * Remove a invocação do combate ativo mantendo currentTurnIndex consistente.
 */
export async function removeInvocationFromCombat(
  campaignId: string | undefined,
  ownerCharacterId: string | undefined,
  invocationId: string
): Promise<void> {
  if (!campaignId || !ownerCharacterId) return;
  const combat = await fetchCombat(campaignId);
  if (!combat || combat.participants.length === 0) return;

  const idx = combat.participants.findIndex(
    (p) => p.invocation?.ownerCharacterId === ownerCharacterId && p.invocation?.invocationId === invocationId
  );
  if (idx === -1) return;

  const participants = combat.participants.filter((_, i) => i !== idx);
  let currentTurnIndex = combat.currentTurnIndex - (idx < combat.currentTurnIndex ? 1 : 0);
  if (currentTurnIndex >= participants.length) currentTurnIndex = 0;

  await postCombat(campaignId, { ...combat, participants, currentTurnIndex });
}

export function logInvocationRoll(
  campaignId: string | undefined,
  characterId: string | undefined,
  roller: string,
  label: string,
  cost: number
) {
  if (!campaignId) return;
  fetch("/api/rolls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "PHYSICAL",
      campaignId,
      characterId,
      roller,
      formula: `${cost} PE`,
      rawRoll: label,
      modifier: 0,
      total: cost,
      label,
      isCritical: false,
      isFumble: false,
      showOnTv: true,
    }),
  }).catch((e) => console.warn("Erro ao registrar invocação:", e));
}
