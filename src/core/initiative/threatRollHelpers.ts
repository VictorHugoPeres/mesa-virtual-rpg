import type { RollRequest } from "@/core/dice/DiceContext";

export function buildThreatAttackRequest(params: {
  displayName: string;
  weaponName: string;
  bonus: number;
  damageFormula?: string;
  critical?: string;
  characterId?: string;
  campaignId?: string;
}): RollRequest {
  return {
    label: `${params.displayName} — ${params.weaponName} (Ataque)`,
    modifier: params.bonus,
    defaultDice: "1d20",
    roller: params.displayName,
    characterId: params.characterId,
    campaignId: params.campaignId,
    linkedDamage: params.damageFormula?.trim() || undefined,
    kind: "attack",
    critical: params.critical,
  };
}

export function buildThreatDamageRequest(params: {
  displayName: string;
  weaponName: string;
  damageFormula?: string;
  characterId?: string;
  campaignId?: string;
}): RollRequest {
  return {
    label: `${params.displayName} — Dano (${params.weaponName})`,
    modifier: 0,
    defaultDice: params.damageFormula || "1d6",
    roller: params.displayName,
    characterId: params.characterId,
    campaignId: params.campaignId,
    kind: "damage",
  };
}
