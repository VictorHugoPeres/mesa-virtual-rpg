/**
 * Regras Oficiais de Invocações v2.5 (Capítulo 10, p. 256–273)
 */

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
  multiTargetDamage: string;
  areaDamage: string;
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
    multiTargetDamage: "1d8",
    areaDamage: "1d6",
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
    singleTargetRangedDamage: "1d12 + 1d6",
    multiTargetDamage: "1d10",
    areaDamage: "1d8",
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
    singleTargetMeleeDamage: "2d12 + 1d8",
    singleTargetRangedDamage: "2d12",
    multiTargetDamage: "1d12",
    areaDamage: "1d10",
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
    singleTargetMeleeDamage: "3d10 + 1d6",
    singleTargetRangedDamage: "2d12 + 1d6",
    multiTargetDamage: "1d12 + 1d6",
    areaDamage: "1d12",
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
    multiTargetDamage: "2d12",
    areaDamage: "1d12 + 1d8",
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

/**
 * Limite oficial de invocações simultâneas em campo:
 * - Padrão: 1 invocação em campo
 * - Controlador: 2 no Nível 1, +1 nos níveis 5, 9, 13, 17 (Treinamento em Controle)
 */
export function getMaxActiveInvocations(specialization: string, level: number): number {
  if (specialization !== "Controlador") return 1;
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
}

/**
 * PV Máximo de Invocação (p. 261):
 * Se for Maldição guardada em Estoque (Manipulação de Maldições), dobra o bônus fixo por grau.
 */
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

/**
 * Defesa de Invocação (p. 261):
 * Base do Grau + Mod. DES + BT do Usuário
 */
export function calcInvocationDefense(
  grade: InvocationGrade,
  dexValue: number,
  ownerBT: number
): number {
  const rule = INVOCATION_GRADE_RULES[grade];
  const dexMod = Math.floor((dexValue - 10) / 2);
  return rule.defenseBase + dexMod + ownerBT;
}

/**
 * CD de Resistência de Invocação (p. 264):
 * 10 + max(1, floor(Nível Usuário / 2)) + Mod. Atributo da Invocação
 */
export function calcInvocationDC(ownerLevel: number, attrValue: number): number {
  const halfLevel = Math.max(1, Math.floor(ownerLevel / 2));
  const mod = Math.floor((attrValue - 10) / 2);
  return 10 + halfLevel + mod;
}

/**
 * Bônus de Ataque / Perícia Treinada da Invocação (p. 262):
 * Mod. Atributo + BT Usuário + floor(Nível Usuário / 2)
 */
export function calcInvocationTestBonus(
  attrValue: number,
  ownerLevel: number,
  ownerBT: number,
  trained = true
): number {
  const mod = Math.floor((attrValue - 10) / 2);
  const halfLevel = Math.floor(ownerLevel / 2);
  return mod + halfLevel + (trained ? ownerBT : 0);
}
