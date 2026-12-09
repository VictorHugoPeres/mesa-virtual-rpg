"use client";

import { CombatEffectResult, describeEffect } from "./submitRoll";

export interface AttackOutcome {
  isHit: boolean;
  isCritical: boolean;
  isFumble: boolean;
  total: number;
  defense: number;
  targetName: string;
}

/** Resultado da jogada de ataque contra a Defesa do alvo. */
export function AttackOutcomeBadge({ outcome }: { outcome: AttackOutcome }) {
  const style = outcome.isCritical
    ? "bg-amber-950/60 text-amber-300 border-amber-500/50"
    : outcome.isHit
      ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/50"
      : "bg-rose-950/60 text-rose-300 border-rose-500/50";

  const text = outcome.isCritical
    ? `💥 CRÍTICO em ${outcome.targetName}!`
    : outcome.isHit
      ? `🎯 ACERTOU ${outcome.targetName}!`
      : outcome.isFumble
        ? `💀 DESASTRE! Errou ${outcome.targetName}.`
        : `❌ ERROU ${outcome.targetName}!`;

  return (
    <div className={`mt-2.5 py-2 px-3 rounded-xl text-xs font-bold border ${style}`}>
      {text}
      <span className="text-[11px] font-normal text-zinc-300/80 block mt-0.5">
        Total: {outcome.total} vs Defesa: {outcome.defense}
        {outcome.isCritical ? " — dados de dano dobrados" : ""}
      </span>
    </div>
  );
}

/** Feedback do dano/cura realmente aplicado no alvo (resposta do servidor). */
export function EffectFeedback({ effect }: { effect: CombatEffectResult }) {
  const isHeal = effect.mode !== "damage";
  return (
    <div
      className={`mt-2 py-2 px-3 rounded-xl border text-xs font-bold ${
        isHeal
          ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
          : "bg-rose-950/60 border-rose-500/50 text-rose-300"
      }`}
    >
      {describeEffect(effect)}
    </div>
  );
}

interface DamageRollSummaryProps {
  total: number;
  rolls: number[];
  modifier: number;
  formula: string;
  doubled: boolean;
}

/** Linha com a rolagem de dano feita automaticamente após o acerto. */
export function DamageRollSummary({ total, rolls, modifier, formula, doubled }: DamageRollSummaryProps) {
  return (
    <div className="mt-2.5 py-2.5 px-3 rounded-xl bg-[#14161A] border border-[#23272F] text-left">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400">
          Dano {doubled ? "(Crítico ×2)" : ""}
        </span>
        <span className="text-xl font-black font-mono text-white">{total}</span>
      </div>
      <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
        {formula}: [{rolls.join(", ")}]{modifier !== 0 ? ` ${modifier > 0 ? "+" : ""}${modifier}` : ""}
      </div>
    </div>
  );
}
