// ────────────────────────────────────────────
// Avaliador e parser de dados (Core Dice Parser)
// ────────────────────────────────────────────

export interface DiceTerm {
  count: number;
  sides: number;
}

/** Expressão de dados com múltiplos grupos (ex: "1d12+1d6+3" → [1d12, 1d6] + 3). */
export interface ParsedFormula {
  dice: DiceTerm[];
  flat: number;
}

/** Compatibilidade: primeiro grupo de dados + modificador fixo. */
export interface ParsedDice {
  count: number;
  sides: number;
  modifier: number;
}

export type RollMode = "normal" | "advantage" | "disadvantage";

export interface RollResult {
  formula: string;
  rolls: number[];
  modifier: number;
  total: number;
  isCritical: boolean;
  isFumble: boolean;
  mode: RollMode;
  keptIndex?: number;
  /** Rolagem de dano com dados dobrados por acerto crítico */
  doubledForCritical?: boolean;
}

export interface RollOptions {
  mode?: RollMode;
  /** Menor face natural do d20 que conta como crítico (padrão 20). */
  critMin?: number;
  /** Rola todos os dados duas vezes (dano de acerto crítico). Modificadores somam uma vez. */
  doubleDice?: boolean;
}

/**
 * Faz o parse de expressões como "1d20+5", "2d8-2", "d20", "1d12 + 1d6 + 3",
 * ignorando texto extra (ex: "1d8 cortante", "2d6+4 fogo").
 * Retorna null se não houver nenhum dado nem número.
 */
export function parseFormula(expr: string): ParsedFormula | null {
  if (!expr || typeof expr !== "string") return null;

  // Considera apenas a parte numérica inicial (para ignorar "cortante", "(Vantagem)" etc.)
  const head = expr.match(/^[\sd\d+\-]+/i)?.[0] ?? "";
  const source = /\d/.test(head) ? head : expr;

  const dice: DiceTerm[] = [];
  let flat = 0;
  let found = false;
  const termRegex = /([+-]?)\s*(\d*)\s*(d)?\s*(\d+)/gi;
  let m: RegExpExecArray | null;

  while ((m = termRegex.exec(source)) !== null) {
    const sign = m[1] === "-" ? -1 : 1;
    if (m[3]) {
      const count = m[2] === "" ? 1 : parseInt(m[2], 10);
      const sides = parseInt(m[4], 10);
      if (count > 0 && sides > 0) {
        dice.push({ count, sides });
        found = true;
      }
    } else {
      flat += sign * parseInt(`${m[2]}${m[4]}`, 10);
      found = true;
    }
  }

  return found ? { dice, flat } : null;
}

/** Compatibilidade com o formato antigo (primeiro grupo + modificador). */
export function parseDiceExpression(expr: string): ParsedDice | null {
  const parsed = parseFormula(expr);
  if (!parsed) return null;
  const first = parsed.dice[0];
  return { count: first?.count ?? 0, sides: first?.sides ?? 0, modifier: parsed.flat };
}

export function formatFormula(parsed: ParsedFormula): string {
  const dicePart = parsed.dice.map((d) => `${d.count}d${d.sides}`).join("+");
  if (!dicePart) return `${parsed.flat}`;
  if (parsed.flat === 0) return dicePart;
  return `${dicePart}${parsed.flat > 0 ? `+${parsed.flat}` : parsed.flat}`;
}

/**
 * Extrai apenas a fórmula limpa de dados de um texto
 * (ex: "1d8 cortante" → "1d8", "1d12 + 1d6 + 2 fogo" → "1d12+1d6+2").
 */
export function extractDiceFormula(raw: string): string {
  if (!raw) return "1d20";
  const parsed = parseFormula(raw);
  if (!parsed) return raw;
  if (parsed.dice.length === 0) return parsed.flat >= 0 ? `+${parsed.flat}` : `${parsed.flat}`;
  return formatFormula(parsed);
}

/** Soma uma constante à fórmula (ex: "1d8" + 3 → "1d8+3"). */
export function addFlatToFormula(raw: string, bonus: number): string {
  const parsed = parseFormula(raw);
  if (!parsed) return raw;
  return formatFormula({ ...parsed, flat: parsed.flat + bonus });
}

/** Verdadeiro se a fórmula é exatamente um d20 (com ou sem modificador). */
export function isSingleD20(raw: string): boolean {
  const parsed = parseFormula(raw);
  return Boolean(parsed && parsed.dice.length === 1 && parsed.dice[0].count === 1 && parsed.dice[0].sides === 20);
}

/**
 * Lê a margem de crítico de uma arma ("20", "19", "18-20", "19/20") e devolve a menor face.
 */
export function parseCritMin(critical?: string | number | null): number {
  if (critical === undefined || critical === null || critical === "") return 20;
  const nums = String(critical).match(/\d+/g)?.map((n) => parseInt(n, 10)).filter((n) => n >= 2 && n <= 20);
  if (!nums || nums.length === 0) return 20;
  return Math.min(...nums);
}

/** Rola um dado simples de 1 a N. */
export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

/**
 * Executa uma rolagem digital com suporte a vantagem/desvantagem (d20),
 * margem de crítico e dados dobrados para dano crítico.
 */
export function rollDigitalDice(
  formula: string,
  modeOrOptions: RollMode | RollOptions = "normal"
): RollResult {
  const opts: RollOptions = typeof modeOrOptions === "string" ? { mode: modeOrOptions } : modeOrOptions;
  const mode = opts.mode ?? "normal";
  const critMin = opts.critMin ?? 20;
  const parsed = parseFormula(formula);

  if (!parsed) {
    const fallbackRoll = rollDie(20);
    return {
      formula,
      rolls: [fallbackRoll],
      modifier: 0,
      total: fallbackRoll,
      isCritical: fallbackRoll >= critMin,
      isFumble: fallbackRoll === 1,
      mode: "normal",
    };
  }

  // Valor fixo sem dados
  if (parsed.dice.length === 0) {
    return {
      formula,
      rolls: [parsed.flat],
      modifier: parsed.flat,
      total: parsed.flat,
      isCritical: false,
      isFumble: false,
      mode: "normal",
    };
  }

  const singleD20 = parsed.dice.length === 1 && parsed.dice[0].count === 1 && parsed.dice[0].sides === 20;

  // d20 com vantagem / desvantagem
  if (singleD20 && mode !== "normal") {
    const roll1 = rollDie(20);
    const roll2 = rollDie(20);
    const kept = mode === "advantage" ? Math.max(roll1, roll2) : Math.min(roll1, roll2);
    return {
      formula: `${formula} (${mode === "advantage" ? "Vantagem" : "Desvantagem"})`,
      rolls: [roll1, roll2],
      modifier: parsed.flat,
      total: kept + parsed.flat,
      isCritical: kept >= critMin,
      isFumble: kept === 1,
      mode,
      keptIndex: kept === roll1 ? 0 : 1,
    };
  }

  const multiplier = opts.doubleDice ? 2 : 1;
  const rolls: number[] = [];
  for (const term of parsed.dice) {
    for (let i = 0; i < term.count * multiplier; i++) {
      rolls.push(rollDie(term.sides));
    }
  }

  const total = rolls.reduce((acc, r) => acc + r, 0) + parsed.flat;

  return {
    formula: opts.doubleDice ? `${formula} (Crítico: dados dobrados)` : formula,
    rolls,
    modifier: parsed.flat,
    total,
    isCritical: singleD20 && rolls[0] >= critMin,
    isFumble: singleD20 && rolls[0] === 1,
    mode: "normal",
    doubledForCritical: opts.doubleDice || undefined,
  };
}

/**
 * Calcula o resultado para uma entrada física inserida manualmente.
 */
export function calculatePhysicalRoll(
  physicalValue: number,
  modifier: number,
  isD20: boolean = true,
  critMin: number = 20
) {
  const total = physicalValue + modifier;
  const isCritical = isD20 && physicalValue >= critMin;
  const isFumble = isD20 && physicalValue === 1;

  return {
    physicalValue,
    modifier,
    total,
    isCritical,
    isFumble,
  };
}
