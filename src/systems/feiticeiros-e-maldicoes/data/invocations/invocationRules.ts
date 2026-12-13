/**
 * Regras Oficiais de Invocações v2.5 (Capítulo 10, p. 256–273)
 */
import { shiftDamageLevel } from "../damageLevels";

export type InvocationType = "Shikigami" | "Marionete" | "Maldição Domada";

export type InvocationGrade =
  | "4° Grau"
  | "3° Grau"
  | "2° Grau"
  | "1° Grau"
  | "Grau Especial";

export const INVOCATION_TYPES: InvocationType[] = [
  "Shikigami",
  "Marionete",
  "Maldição Domada",
];

export const INVOCATION_GRADES: InvocationGrade[] = [
  "4° Grau",
  "3° Grau",
  "2° Grau",
  "1° Grau",
  "Grau Especial",
];

export interface GradeRuleConfig {
  peCost: number;
  attributePoints: number;
  maxAttribute: number;
  hpFixedBase: number;
  usesFullCon: boolean;
  levelMultiplier: number;
  defenseBase: number;
  extraTrainedSkills: number;
  baseActionsTraits: number;
  singleTargetMeleeDamage: string;
  singleTargetRangedDamage: string;
  damageSave: string;
  multiTargetDamage: string | null;
  areaDamage: string | null;
  healSingle: string;
  healMulti: string | null;
  modMultiplier: number;
  maxActionPe: number;
  areaSize: number | null;
  rangedDistance: string;
}

export const INVOCATION_GRADE_RULES: Record<InvocationGrade, GradeRuleConfig> = {
  "4° Grau": {
    peCost: 2,
    attributePoints: 10,
    maxAttribute: 16,
    hpFixedBase: 10,
    usesFullCon: false,
    levelMultiplier: 1,
    defenseBase: 10,
    extraTrainedSkills: 1,
    baseActionsTraits: 2,
    singleTargetMeleeDamage: "2d8",
    singleTargetRangedDamage: "1d12",
    damageSave: "1d8",
    multiTargetDamage: null,
    areaDamage: null,
    healSingle: "1d4",
    healMulti: null,
    modMultiplier: 1,
    maxActionPe: 2,
    areaSize: null,
    rangedDistance: "6m",
  },
  "3° Grau": {
    peCost: 4,
    attributePoints: 15,
    maxAttribute: 20,
    hpFixedBase: 25,
    usesFullCon: false,
    levelMultiplier: 1,
    defenseBase: 12,
    extraTrainedSkills: 1,
    baseActionsTraits: 2,
    singleTargetMeleeDamage: "2d10",
    singleTargetRangedDamage: "1d12+1d6",
    damageSave: "1d12",
    multiTargetDamage: "1d10",
    areaDamage: "1d8",
    healSingle: "1d8",
    healMulti: "1d4",
    modMultiplier: 1,
    maxActionPe: 4,
    areaSize: 3,
    rangedDistance: "9m",
  },
  "2° Grau": {
    peCost: 6,
    attributePoints: 20,
    maxAttribute: 24,
    hpFixedBase: 40,
    usesFullCon: true,
    levelMultiplier: 1,
    defenseBase: 16,
    extraTrainedSkills: 2,
    baseActionsTraits: 3,
    singleTargetMeleeDamage: "2d12+1d8",
    singleTargetRangedDamage: "2d12",
    damageSave: "1d12+1d6",
    multiTargetDamage: "1d12",
    areaDamage: "1d10",
    healSingle: "1d12",
    healMulti: "1d6",
    modMultiplier: 1,
    maxActionPe: 6,
    areaSize: 4.5,
    rangedDistance: "15m",
  },
  "1° Grau": {
    peCost: 8,
    attributePoints: 30,
    maxAttribute: 26,
    hpFixedBase: 60,
    usesFullCon: true,
    levelMultiplier: 1.5,
    defenseBase: 20,
    extraTrainedSkills: 2,
    baseActionsTraits: 3,
    singleTargetMeleeDamage: "3d10+1d6",
    singleTargetRangedDamage: "2d12+1d6",
    damageSave: "2d12",
    multiTargetDamage: "1d12+1d6",
    areaDamage: "1d12",
    healSingle: "1d12+1d8",
    healMulti: "1d8",
    modMultiplier: 1,
    maxActionPe: 8,
    areaSize: 6,
    rangedDistance: "21m",
  },
  "Grau Especial": {
    peCost: 12,
    attributePoints: 40,
    maxAttribute: 30,
    hpFixedBase: 80,
    usesFullCon: true,
    levelMultiplier: 2,
    defenseBase: 24,
    extraTrainedSkills: 3,
    baseActionsTraits: 4,
    singleTargetMeleeDamage: "4d12",
    singleTargetRangedDamage: "3d12",
    damageSave: "2d12+1d6",
    multiTargetDamage: "2d12",
    areaDamage: "1d12+1d8",
    healSingle: "2d12+1d6",
    healMulti: "1d12+1d4",
    modMultiplier: 2,
    maxActionPe: 10,
    areaSize: 7.5,
    rangedDistance: "30m",
  },
};

export function normalizeInvocationGrade(grade: string): InvocationGrade {
  const g = grade.toLowerCase();
  if (g.includes("especial")) return "Grau Especial";
  if (g.includes("1")) return "1° Grau";
  if (g.includes("2")) return "2° Grau";
  if (g.includes("3")) return "3° Grau";
  return "4° Grau";
}

export function getMaxActiveInvocations(specialization: string, level: number): number {
  if (specialization !== "Controlador") return 1;
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
}

export function calcInvocationHP(
  grade: InvocationGrade,
  conValue: number,
  ownerLevel: number,
  isStoredCurse = false
): number {
  const rule = INVOCATION_GRADE_RULES[grade];
  const fixedBase = isStoredCurse ? rule.hpFixedBase * 2 : rule.hpFixedBase;
  const conPart = rule.usesFullCon ? conValue : Math.floor(conValue / 2);
  const levelPart = Math.floor(ownerLevel * rule.levelMultiplier);
  return Math.max(1, fixedBase + conPart + levelPart);
}

export function calcInvocationDefense(grade: InvocationGrade, dexValue: number, ownerBT: number): number {
  const rule = INVOCATION_GRADE_RULES[grade];
  return rule.defenseBase + Math.floor((dexValue - 10) / 2) + ownerBT;
}

export function calcInvocationDC(ownerLevel: number, attrValue: number): number {
  return 10 + Math.max(1, Math.floor(ownerLevel / 2)) + Math.floor((attrValue - 10) / 2);
}

export function calcInvocationTestBonus(
  attrValue: number,
  ownerLevel: number,
  ownerBT: number,
  trained = true
): number {
  return Math.floor((attrValue - 10) / 2) + Math.floor(ownerLevel / 2) + (trained ? ownerBT : 0);
}

export interface ActionLike {
  actionType: "simples" | "complexa" | "reacao";
  category: "ataque" | "cura" | "auxilio";
  resolution: "jogada" | "tr";
  targeting: "unico" | "multiplo" | "area";
  melee: boolean;
  attribute: string;
  bonusLevels: number;
  diceOverride: string;
  peCost: number;
}

/** Fórmula de dano/cura da ação pela tabela do Grau (p. 265/267) + shiftDamageLevel (+3 níveis se Corpo a Corpo). */
export function calcActionDice(
  grade: string,
  action: ActionLike,
  attributes: Record<string, number>
): string | null {
  if (action.diceOverride?.trim()) return action.diceOverride.trim();
  if (action.category === "auxilio") return null;

  const r = INVOCATION_GRADE_RULES[normalizeInvocationGrade(grade)];
  const mod = Math.floor(((attributes[action.attribute] ?? 10) - 10) / 2) * r.modMultiplier;

  let base: string | null;
  if (action.category === "cura") {
    base = action.targeting === "unico" ? r.healSingle : r.healMulti;
  } else if (action.targeting === "area") {
    base = r.areaDamage;
  } else if (action.targeting === "multiplo") {
    base = r.multiTargetDamage;
  } else {
    base = action.resolution === "tr" ? r.damageSave : r.singleTargetRangedDamage;
  }
  if (!base) return null;

  const levels = (action.category === "ataque" && action.melee ? 3 : 0) + (action.bonusLevels || 0);
  const dice = levels !== 0 ? shiftDamageLevel(base, levels) : base;
  return mod !== 0 ? `${dice}${mod > 0 ? `+${mod}` : mod}` : dice;
}

/** Custo de invocação considerando ações/características acima da cota base do Grau (p. 263). */
export function calcSummonCost(
  grade: string,
  actions: { actionType: "simples" | "complexa" | "reacao" }[],
  traitsCount: number
): { total: number; base: number; extraCost: number; extraSlotsUsed: number; baseSlots: number } {
  const r = INVOCATION_GRADE_RULES[normalizeInvocationGrade(grade)];
  const entries = [
    ...actions.map((a) => (a.actionType === "complexa" ? 2 : 1)),
    ...Array.from({ length: traitsCount }, () => 1),
  ].sort((a, b) => b - a);
  const extra = entries.slice(r.baseActionsTraits);
  const extraCost = extra.reduce((acc, c) => acc + c, 0);
  return {
    total: r.peCost + extraCost,
    base: r.peCost,
    extraCost,
    extraSlotsUsed: extra.length,
    baseSlots: r.baseActionsTraits,
  };
}
