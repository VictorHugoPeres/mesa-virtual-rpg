import {
  EnemyDifficulty,
  generateEnemyStatsV25,
} from "./enemyGeneratorV25";
import { READY_BESTIARY_LOW, ReadyThreatPreset } from "./readyBestiaryLow";
import { READY_BESTIARY_HIGH } from "./readyBestiaryHigh";

export type { ReadyThreatPreset, ReadyThreatAttack } from "./readyBestiaryLow";
export { READY_BESTIARY_LOW, READY_BESTIARY_HIGH };

export const READY_BESTIARY_V06: ReadyThreatPreset[] = [
  ...READY_BESTIARY_LOW,
  ...READY_BESTIARY_HIGH,
];

/**
 * Escalona uma ameaça do Grimório v0.6 para os parâmetros balanceados do Grimório v2.5,
 * recalculando PV, PE, Defesa, Deslocamento, Acerto e CD pelas tabelas oficiais v2.5.
 */
export function scaleThreatToV25(
  threat: ReadyThreatPreset,
  difficulty: EnemyDifficulty = "Intermediário"
): ReadyThreatPreset & { scaledCD: number; scaledBT: number; versionTag: "v2.5" } {
  const gen = generateEnemyStatsV25({
    nd: threat.nd,
    tier: threat.tier,
    difficulty,
    size: threat.size,
    customCon: threat.attributes.CON,
    customDex: threat.attributes.DEX,
  });

  const scaledAttacks = threat.attacks.map((atk, idx) => ({
    ...atk,
    attackBonus: gen.attackBonus,
    damage: idx === 0 ? gen.suggestedDamageDice : atk.damage,
  }));

  const updatedTraits = `${threat.traits}\n\n[Escalado para F&M v2.5 (${difficulty})]: BT +${gen.bt} | CD ${gen.dc} | TR +${gen.savingThrowBonus} | RD Geral ${gen.generalRD}.`;

  return {
    ...threat,
    hp: gen.hp,
    pe: threat.originId === "restringido" ? 0 : gen.pe,
    defense: gen.defense,
    movement: gen.movement,
    attacks: scaledAttacks,
    traits: updatedTraits,
    scaledCD: gen.dc,
    scaledBT: gen.bt,
    versionTag: "v2.5",
  };
}
