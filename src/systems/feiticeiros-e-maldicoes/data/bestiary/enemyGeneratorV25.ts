/**
 * Gerador Automático de Inimigos v2.5 (Grimório das Maldições v2.5, p. 6–54)
 */

export type EnemyTier = "Lacaio" | "Capanga" | "Comum" | "Desafio" | "Calamidade";
export type EnemyDifficulty = "Iniciante" | "Intermediário" | "Experiente";
export type EnemySize = "Minúsculo" | "Pequeno" | "Médio" | "Grande" | "Enorme" | "Colossal";

export const ENEMY_TIERS: EnemyTier[] = ["Lacaio", "Capanga", "Comum", "Desafio", "Calamidade"];
export const ENEMY_DIFFICULTIES: EnemyDifficulty[] = ["Iniciante", "Intermediário", "Experiente"];
export const ENEMY_SIZES: EnemySize[] = ["Minúsculo", "Pequeno", "Médio", "Grande", "Enorme", "Colossal"];

export const TIER_ND_LIMITS: Record<EnemyTier, { min: number; max: number }> = {
  Lacaio: { min: 1, max: 10 },
  Capanga: { min: 1, max: 20 },
  Comum: { min: 1, max: 20 },
  Desafio: { min: 3, max: 20 },
  Calamidade: { min: 5, max: 30 },
};

export const SIZE_BASE_MOVEMENT: Record<EnemySize, number> = {
  Minúsculo: 9,
  Pequeno: 9,
  Médio: 9,
  Grande: 12,
  Enorme: 13.5,
  Colossal: 18,
};

export const TIER_PLAYERS_RECOMMENDED: Record<EnemyTier, string> = {
  Lacaio: "1 jog.",
  Capanga: "1 jog.",
  Comum: "2 jog.",
  Desafio: "4 jog.",
  Calamidade: "6 jog.",
};

export function getEnemyBTByND(nd: number): number {
  if (nd >= 17) return 6;
  if (nd >= 13) return 5;
  if (nd >= 9) return 4;
  if (nd >= 5) return 3;
  return 2;
}

export function getEnemyGradeByND(nd: number): string {
  if (nd >= 19) return "Grau Especial";
  if (nd >= 14) return "1° Grau";
  if (nd >= 8) return "2° Grau";
  if (nd >= 5) return "3° Grau";
  return "4° Grau";
}

export function getEnemyMovement(size: EnemySize, tier: EnemyTier, nd: number): number {
  const base = SIZE_BASE_MOVEMENT[size] || 9;
  if (tier === "Lacaio") return base;
  const mult = nd >= 17 ? 3 : nd >= 9 ? 2 : nd >= 5 ? 1.5 : 1;
  return Math.round(base * mult * 10) / 10;
}

export function getEnemyAttributeCap(tier: EnemyTier): number {
  if (tier === "Lacaio") return 20;
  if (tier === "Capanga") return 24;
  if (tier === "Comum") return 26;
  if (tier === "Desafio") return 30;
  return 32;
}

export function getEnemyAttributeTotal(tier: EnemyTier, nd: number): number {
  const bt = getEnemyBTByND(nd);
  if (tier === "Lacaio") return 20 + nd;
  if (tier === "Capanga") return 20 + nd;
  if (tier === "Comum") return 20 + nd + bt;
  return 25 + 2 * nd + 2 * bt;
}

const DAMAGE_DICE_BY_ND: { avg: number; dice: string }[] = [
  { avg: 5, dice: "1d4+3" },     // ND 1
  { avg: 8, dice: "1d6+5" },     // ND 2
  { avg: 14, dice: "2d6+7" },    // ND 3
  { avg: 17, dice: "2d8+8" },    // ND 4
  { avg: 22, dice: "2d10+11" },  // ND 5
  { avg: 26, dice: "2d12+13" },  // ND 6
  { avg: 30, dice: "3d10+14" },  // ND 7
  { avg: 34, dice: "3d12+15" },  // ND 8
  { avg: 38, dice: "4d8+20" },   // ND 9
  { avg: 42, dice: "4d8+24" },   // ND 10
  { avg: 47, dice: "4d10+25" },  // ND 11
  { avg: 52, dice: "4d12+26" },  // ND 12
  { avg: 57, dice: "5d10+30" },  // ND 13
  { avg: 62, dice: "5d12+30" },  // ND 14
  { avg: 67, dice: "6d10+34" },  // ND 15
  { avg: 72, dice: "6d10+39" },  // ND 16
  { avg: 77, dice: "6d10+44" },  // ND 17
  { avg: 82, dice: "6d12+43" },  // ND 18
  { avg: 87, dice: "7d10+49" },  // ND 19
  { avg: 90, dice: "7d10+52" },  // ND 20
  { avg: 100, dice: "8d10+56" }, // ND 21
  { avg: 105, dice: "8d10+61" }, // ND 22
  { avg: 110, dice: "8d12+58" }, // ND 23
  { avg: 115, dice: "8d12+63" }, // ND 24
  { avg: 120, dice: "9d10+71" }, // ND 25
  { avg: 125, dice: "9d10+76" }, // ND 26
  { avg: 130, dice: "9d12+72" }, // ND 27
  { avg: 140, dice: "10d12+75" },// ND 28
  { avg: 150, dice: "12d10+84" },// ND 29
  { avg: 150, dice: "12d10+84" },// ND 30
];

export interface GeneratedEnemyStats {
  nd: number;
  tier: EnemyTier;
  difficulty: EnemyDifficulty;
  bt: number;
  grade: string;
  hp: number;
  pe: number;
  defense: number;
  movement: number;
  attention: number;
  initiative: number;
  attackBonus: number;
  dc: number;
  savingThrowBonus: number;
  averageDamage: number;
  suggestedDamageDice: string;
  generalRD: number;
  actionsSummary: string;
  suggestedAttributes: { FOR: number; DEX: number; CON: number; INT: number; SAB: number; PRE: number };
}

export function generateEnemyStatsV25(params: {
  nd: number;
  tier: EnemyTier;
  difficulty: EnemyDifficulty;
  size: EnemySize;
  prolongedCombat?: boolean;
  customCon?: number;
  customDex?: number;
}): GeneratedEnemyStats {
  const limits = TIER_ND_LIMITS[params.tier];
  const nd = Math.max(limits.min, Math.min(limits.max, params.nd));
  const bt = getEnemyBTByND(nd);
  const grade = getEnemyGradeByND(nd);
  const cap = getEnemyAttributeCap(params.tier);

  // Atributos sugeridos distribuídos proporcionalmente
  const totalPts = getEnemyAttributeTotal(params.tier, nd);
  const baseAttr = Math.min(cap, Math.max(10, Math.round(10 + totalPts / 8)));
  const primary = Math.min(cap, Math.max(12, Math.round(10 + totalPts / 4.5)));
  const suggestedAttributes = {
    FOR: primary,
    DEX: params.customDex ?? baseAttr,
    CON: params.customCon ?? baseAttr,
    INT: Math.min(cap, Math.max(8, baseAttr - 2)),
    SAB: Math.min(cap, Math.max(8, baseAttr - 2)),
    PRE: Math.min(cap, Math.max(6, baseAttr - 4)),
  };

  const conVal = suggestedAttributes.CON;
  const dexMod = Math.floor((suggestedAttributes.DEX - 10) / 2);
  const mainMod = Math.floor((primary - 10) / 2);

  // Multiplicador M de CON (p. 25, 29, 37, 45)
  const conMult = params.tier === "Calamidade"
    ? 3
    : nd >= 17 ? 6 : nd >= 13 ? 5 : nd >= 9 ? 4 : nd >= 5 ? 3 : 2;

  const baseHpPerNd: Record<EnemyTier, number> = {
    Lacaio: 10,
    Capanga: 40,
    Comum: 60,
    Desafio: 90,
    Calamidade: 180,
  };

  const hpBase =
    params.tier === "Lacaio"
      ? 10
      : params.tier === "Desafio" && nd === 20
      ? 1900
      : baseHpPerNd[params.tier] * nd;
  let hp = hpBase + conVal * conMult;
  if (params.prolongedCombat) hp *= 2;

  // PE por Patamar
  const pe = params.tier === "Lacaio" ? 0
    : params.tier === "Capanga" ? nd
    : params.tier === "Comum" ? nd * 2
    : nd * 3;

  // Defesa por Patamar e Dificuldade
  let defBase = 10;
  if (params.tier === "Comum") {
    defBase = (params.difficulty === "Iniciante" ? 10 : params.difficulty === "Intermediário" ? 12 : 14) + nd;
    if (params.difficulty === "Experiente" && nd >= 13) defBase += 6;
  } else if (params.tier === "Desafio" || params.tier === "Calamidade") {
    const diffAdd = params.difficulty === "Iniciante" ? 7 : params.difficulty === "Intermediário" ? 15 : 20;
    defBase = diffAdd + nd;
    if (params.tier === "Calamidade" && nd >= 23) defBase += 4;
  }
  const defense = defBase + dexMod;

  // Acerto, CD, TR
  const diffAtkAdd = params.difficulty === "Iniciante" ? 2 : params.difficulty === "Intermediário" ? 4 : 7;
  const tierAtkAdd = params.tier === "Desafio" || params.tier === "Calamidade" ? 5 : 0;
  const attackBonus = nd + diffAtkAdd + tierAtkAdd + mainMod;

  const diffCdAdd = params.difficulty === "Iniciante" ? 4 : params.difficulty === "Intermediário" ? 8 : 13;
  const dc = (params.tier === "Lacaio" ? nd : nd + diffCdAdd) + mainMod;

  const savingThrowBonus = nd + (params.difficulty === "Iniciante" ? 1 : params.difficulty === "Intermediário" ? 3 : 5) + mainMod;

  const dmgEntry = DAMAGE_DICE_BY_ND[Math.min(29, Math.max(0, nd - 1))];
  const averageDamage = params.tier === "Lacaio" ? Math.max(3, Math.round(dmgEntry.avg * 0.65)) : dmgEntry.avg;
  const suggestedDamageDice = params.tier === "Lacaio" ? (nd <= 2 ? "1d4+1" : nd <= 4 ? "2d4+3" : "2d10+6") : dmgEntry.dice;

  const generalRD = params.tier === "Lacaio" || nd < 5 ? 0 : Math.min(30, nd + (params.tier === "Calamidade" ? 4 : 0));
  const attentionBonus = params.tier === "Lacaio" ? 0 : params.tier === "Capanga" ? 5 : params.tier === "Comum" ? 10 : 15;
  const attention = 10 + attentionBonus + Math.floor((suggestedAttributes.SAB - 10) / 2);
  const initiative = params.tier === "Lacaio" ? dexMod : Math.min(20, nd) + Math.floor(dexMod / 2);

  const actionsSummary =
    params.tier === "Lacaio" || params.tier === "Capanga"
      ? "1 Ação Comum, 1 Bônus, 1 Movimento, 1 Reação"
      : params.tier === "Comum"
      ? `${1 + Math.floor(nd / 5)} Ações Comuns, ${1 + Math.floor(nd / 10)} Ação Rápida`
      : params.tier === "Desafio"
      ? `${2 + Math.floor(nd / 8)} Ações Comuns, ${1 + Math.floor(nd / 8)} Ações Rápidas`
      : `${3 + Math.floor(nd / 10)} Ações Comuns, ${1 + Math.floor(nd / 10)} Ações Rápidas`;

  return {
    nd,
    tier: params.tier,
    difficulty: params.difficulty,
    bt,
    grade,
    hp,
    pe,
    defense,
    movement: getEnemyMovement(params.size, params.tier, nd),
    attention,
    initiative,
    attackBonus,
    dc,
    savingThrowBonus,
    averageDamage,
    suggestedDamageDice,
    generalRD,
    actionsSummary,
    suggestedAttributes,
  };
}
