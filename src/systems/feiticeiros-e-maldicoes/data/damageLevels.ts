// ────────────────────────────────────────────
// Níveis de Dano — Livro Base F&M, p.138
// Aumentar: o último dado sobe d4 → d6 → d8 → d10 → d12;
// passando do d12, adiciona-se um novo d4 (1d12 → 1d12+1d4 → … → 2d12 → 2d12+1d4).
// Reduzir: o caminho inverso, até chegar em 1 de dano.
// ────────────────────────────────────────────

const DIE_STEPS = [2, 3, 4, 6, 8, 10, 12];

/** Converte "1d12+1d6" em [12, 6] (um item por dado). */
export function diceToSides(formula: string): number[] {
  const sides: number[] = [];
  const regex = /(\d*)d(\d+)/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(formula)) !== null) {
    const count = m[1] === "" ? 1 : parseInt(m[1], 10);
    const s = parseInt(m[2], 10);
    for (let i = 0; i < count; i++) sides.push(s);
  }
  return sides.sort((a, b) => b - a);
}

/** Converte [12, 12, 6] em "2d12+1d6". */
export function sidesToDice(sides: number[]): string {
  if (sides.length === 0) return "1";
  const counts = new Map<number, number>();
  for (const s of [...sides].sort((a, b) => b - a)) counts.set(s, (counts.get(s) || 0) + 1);
  return [...counts.entries()].map(([s, c]) => `${c}d${s}`).join("+");
}

function stepUp(sides: number[]): number[] {
  const next = [...sides].sort((a, b) => b - a);
  if (next.length === 0) return [2];
  const last = next[next.length - 1];
  if (last >= 12) return [...next, 4];
  const idx = DIE_STEPS.findIndex((s) => s > last);
  next[next.length - 1] = DIE_STEPS[idx === -1 ? DIE_STEPS.length - 1 : idx];
  return next;
}

function stepDown(sides: number[]): number[] {
  const next = [...sides].sort((a, b) => b - a);
  if (next.length === 0) return [];
  const last = next[next.length - 1];
  const idx = DIE_STEPS.indexOf(last);
  if (idx <= 0) {
    // Abaixo de 1d2: dado adicional some; dado único vira 1 de dano fixo
    return next.length > 1 ? next.slice(0, -1) : [];
  }
  // Um dado adicional de d4 some, voltando o anterior ao d12
  if (next.length > 1 && last === 4) return next.slice(0, -1);
  next[next.length - 1] = DIE_STEPS[idx - 1];
  return next;
}

/** Aumenta (ou reduz, se negativo) os níveis de dano de uma fórmula de dados. */
export function shiftDamageLevel(formula: string, levels: number): string {
  let sides = diceToSides(formula);
  if (sides.length === 0) return formula;
  for (let i = 0; i < Math.abs(levels); i++) {
    sides = levels > 0 ? stepUp(sides) : stepDown(sides);
  }
  return sidesToDice(sides);
}
