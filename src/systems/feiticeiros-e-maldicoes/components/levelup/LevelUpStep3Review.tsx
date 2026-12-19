"use client";

import { ArrowRight, BookOpen, RefreshCw, Sparkles } from "lucide-react";
import {
  FMCharacterData,
  LevelUpPlan,
  calcDefense,
  getProficiencyBonus,
} from "@/systems/feiticeiros-e-maldicoes";
import type { ApplyLevelUpResult } from "@/systems/feiticeiros-e-maldicoes/data/levelup/applyLevelUp";

interface LevelUpStep3ReviewProps {
  before: FMCharacterData;
  plan: LevelUpPlan;
  preview: ApplyLevelUpResult;
}

export function LevelUpStep3Review({ before, plan, preview }: LevelUpStep3ReviewProps) {
  const after = preview.updated;
  const rows = [
    { label: "Nível Total", prev: `${before.level}`, next: `${after.level}`, color: "text-zinc-100" },
    { label: "PV Máximo", prev: `${before.hp.max}`, next: `${after.hp.max}`, color: "text-rose-400" },
    {
      label: plan.isStamina ? "Estamina Máx." : "PE Máximo",
      prev: `${before.energy.max}`,
      next: `${after.energy.max}`,
      color: "text-sky-400",
    },
    { label: "Defesa Total", prev: `${calcDefense(before)}`, next: `${calcDefense(after)}`, color: "text-zinc-200" },
    { label: "Bônus de Trein. (BT)", prev: `+${getProficiencyBonus(before.level)}`, next: `+${getProficiencyBonus(after.level)}`, color: "text-zinc-200" },
    { label: "CD da Técnica", prev: `${before.cursedProfile.techniqueDC}`, next: `${after.cursedProfile.techniqueDC}`, color: "text-zinc-200" },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-zinc-100">
          Revisão Final — Nível {before.level} → {after.level}
        </h3>
        <p className="text-xs text-zinc-400">
          Confira as alterações que serão salvas e sincronizadas na sua ficha.
        </p>
      </div>

      {/* Comparativo Antes -> Depois */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {rows.map((r) => (
          <div key={r.label} className="p-3 rounded-xl bg-[#14161A] border border-[#23272F]">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 block">
              {r.label}
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-mono font-bold">
              <span className="text-zinc-400">{r.prev}</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
              <span className={r.color}>{r.next}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Resumo textual */}
      <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-rose-400" />
          Resumo do Nível
        </span>
        <p className="text-xs text-zinc-200 leading-relaxed">{preview.summary}</p>
        {preview.convertedAptitudePoints > 0 && (
          <p className="text-[11px] text-amber-300">
            • {preview.convertedAptitudePoints} ponto(s) acima do teto 5 de aptidão registrados como Aptidão gratuita (p. 366).
          </p>
        )}
      </div>

      {/* Lembretes pós-nível */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {plan.newSpellSlotsHint && (
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-[#23272F] flex items-start gap-2 text-[11px] text-zinc-300">
            <BookOpen className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            <span>{plan.newSpellSlotsHint}</span>
          </div>
        )}
        <div className="p-3 rounded-xl bg-[#0B0C0E] border border-[#23272F] flex items-start gap-2 text-[11px] text-zinc-300">
          <RefreshCw className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            Cota de Retreino atual: até <strong className="text-zinc-100">{getProficiencyBonus(after.level)}</strong> troca(s) permitida(s) pelo BT (consulte o Mestre).
          </span>
        </div>
      </div>
    </div>
  );
}
