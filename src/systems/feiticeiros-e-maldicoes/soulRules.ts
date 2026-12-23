export type SoulStateType = "Estável" | "Danificado" | "Instável" | "Crítico" | "Morto";

export interface SoulStateResult {
  state: SoulStateType;
  percentage: number;
  rollPenalty: number;
  extraEnergyCost: number;
  hasDisadvantage: boolean;
  conditions: string[];
  description: string;
}

/**
 * Helper dos Estados da Alma v2.5 conforme a Integridade:
 * - Estável (> 75%): sem penalidades
 * - Danificado (< 75%): -3 em testes e rolagens, +2 PE/estamina no custo de habilidades
 * - Instável (< 50%): -6 em testes e rolagens, +3 PE/estamina, condição Exposto
 * - Crítico (< 25%): -8 e desvantagem em testes, +5 PE/estamina, condições Exposto e Fragilizado
 * - Morto (0%): alma destruída, morte imediata
 */
export function getSoulState(currentIntegrity: number, maxIntegrity: number): SoulStateResult {
  if (maxIntegrity <= 0) {
    return {
      state: "Morto",
      percentage: 0,
      rollPenalty: -8,
      extraEnergyCost: 5,
      hasDisadvantage: true,
      conditions: ["Exposto", "Fragilizado", "Derrotado"],
      description: "Alma destruída.",
    };
  }

  const pct = (currentIntegrity / maxIntegrity) * 100;

  if (currentIntegrity <= 0) {
    return {
      state: "Morto",
      percentage: 0,
      rollPenalty: -8,
      extraEnergyCost: 5,
      hasDisadvantage: true,
      conditions: ["Exposto", "Fragilizado", "Derrotado"],
      description: "Alma distorcida por completo; morte imediata.",
    };
  }

  if (pct < 25) {
    return {
      state: "Crítico",
      percentage: Math.round(pct),
      rollPenalty: -8,
      extraEnergyCost: 5,
      hasDisadvantage: true,
      conditions: ["Exposto", "Fragilizado"],
      description: "-8 e desvantagem em testes; +5 PE no custo de habilidades; Exposto e Fragilizado.",
    };
  }

  if (pct < 50) {
    return {
      state: "Instável",
      percentage: Math.round(pct),
      rollPenalty: -6,
      extraEnergyCost: 3,
      hasDisadvantage: false,
      conditions: ["Exposto"],
      description: "-6 em todos os testes e rolagens; +3 PE no custo de habilidades; Exposto.",
    };
  }

  if (pct < 75) {
    return {
      state: "Danificado",
      percentage: Math.round(pct),
      rollPenalty: -3,
      extraEnergyCost: 2,
      hasDisadvantage: false,
      conditions: [],
      description: "-3 em todos os testes e rolagens; +2 PE no custo de habilidades.",
    };
  }

  return {
    state: "Estável",
    percentage: Math.round(pct),
    rollPenalty: 0,
    extraEnergyCost: 0,
    hasDisadvantage: false,
    conditions: [],
    description: "Alma em harmonia e estável.",
  };
}
