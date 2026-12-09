import { TEN_SHADOWS_PRESETS, InvocationPreset, InvocationAttackAction } from "./tenShadowsPresets";
import { RIKA_STAGES, OTHER_TECHNIQUE_PRESETS } from "./techniqueShikigamiPresets";

export type { InvocationPreset, InvocationAttackAction };
export { TEN_SHADOWS_PRESETS, RIKA_STAGES, OTHER_TECHNIQUE_PRESETS };

export const ALL_INVOCATION_PRESETS: InvocationPreset[] = [
  ...TEN_SHADOWS_PRESETS,
  ...RIKA_STAGES,
  ...OTHER_TECHNIQUE_PRESETS,
];

/**
 * Retorna o estágio oficial da Rika correspondente ao BT do dono (+2 a +6)
 */
export function getRikaByBT(bt: number): InvocationPreset {
  const clamped = Math.max(2, Math.min(6, bt));
  return RIKA_STAGES.find((r) => r.btStage === clamped) || RIKA_STAGES[0];
}

/**
 * Extrai ataques e fórmulas roláveis do texto `actionsAndTraits` para uso no DiceContext
 */
export function parseInvocationActions(actionsAndTraits: string): InvocationAttackAction[] {
  if (!actionsAndTraits) return [];
  const lines = actionsAndTraits.split("\n");
  const results: InvocationAttackAction[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith("•") && !line.startsWith("-")) continue;

    // Ex: "• Mordida [Complexa]: Alcance 1,5m, +5 para acertar, 2d8+3 perfurante."
    const clean = line.replace(/^[•\-]\s*/, "");
    const colonIdx = clean.indexOf(":");
    const namePart = colonIdx !== -1 ? clean.slice(0, colonIdx).replace(/\[.*?\]/g, "").trim() : "Ação";
    const bodyPart = colonIdx !== -1 ? clean.slice(colonIdx + 1) : clean;

    const dmgMatch = bodyPart.match(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/i);
    const atkMatch = bodyPart.match(/([+-]\d+)\s*(?:para acertar|acerto)/i);

    if (dmgMatch || atkMatch) {
      results.push({
        name: namePart || "Ataque",
        attackBonus: atkMatch ? parseInt(atkMatch[1], 10) : undefined,
        damageFormula: dmgMatch ? dmgMatch[1].replace(/\s+/g, "") : "1d6",
      });
    }
  }

  return results;
}
