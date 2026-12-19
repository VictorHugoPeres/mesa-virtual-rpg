"use client";

import { useState } from "react";
import { Lock, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import {
  FMCharacterData,
  Specialization,
  SPEC_TABLE,
  getEffectiveClassLevels,
  validateMulticlass,
} from "@/systems/feiticeiros-e-maldicoes";

const ALL_SPECS: Specialization[] = [
  "Lutador",
  "Especialista em Combate",
  "Especialista em Técnica",
  "Controlador",
  "Suporte",
  "Restringido",
];

interface LevelUpStep1ClassProps {
  data: FMCharacterData;
  selectedSpec: Specialization;
  onSelectSpec: (spec: Specialization) => void;
  masterOverride: boolean;
  onToggleMasterOverride: (val: boolean) => void;
}

export function LevelUpStep1Class({
  data,
  selectedSpec,
  onSelectSpec,
  masterOverride,
  onToggleMasterOverride,
}: LevelUpStep1ClassProps) {
  const [showAllInfo, setShowAllInfo] = useState(false);
  const classLevels = getEffectiveClassLevels(data);

  const currentSpecs = ALL_SPECS.filter((s) => (classLevels[s] ?? 0) > 0);
  const newSpecs = ALL_SPECS.filter((s) => !(classLevels[s] ?? 0));

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-zinc-100">
          Escolha a Especialização do Nível {(data.level || 1) + 1}
        </h3>
        <p className="text-xs text-zinc-400">
          Evolua sua classe atual ou adicione uma nova especialização por Multiclasse (p. 47).
        </p>
      </div>

      {/* Especializações atuais */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Especialização Atual
        </span>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {currentSpecs.map((spec) => {
            const curLvl = classLevels[spec] ?? 1;
            const info = SPEC_TABLE[spec];
            const isSelected = selectedSpec === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => onSelectSpec(spec)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-rose-500/10 border-rose-500 text-zinc-100"
                    : "bg-[#14161A] border-[#23272F] hover:bg-[#1A1D24] text-zinc-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">{spec}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {spec} {curLvl} → <span className="text-rose-400 font-semibold">{spec} {curLvl + 1}</span>
                    </p>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" />}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#0B0C0E] border border-[#23272F] text-rose-300">
                    +{info.hpPerLevel} PV ({info.hitDie})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0B0C0E] border border-[#23272F] text-sky-300">
                    {spec === "Restringido" ? "+4 Estamina" : `+${info.pePerLevel} PE`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multiclasse */}
      <div className="space-y-2.5 pt-2 border-t border-[#23272F]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
            Nova Especialização (Multiclasse)
          </span>
          <button
            type="button"
            onClick={() => onToggleMasterOverride(!masterOverride)}
            className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
              masterOverride
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                : "bg-[#14161A] border-[#23272F] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {masterOverride ? "Mestre liberou ignorar req." : "Usar mesmo assim (Mestre)"}
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {newSpecs.map((spec) => {
            const check = validateMulticlass(data, spec);
            const info = SPEC_TABLE[spec];
            const isLocked = !check.allowed && !masterOverride;
            const isSelected = selectedSpec === spec;
            return (
              <button
                key={spec}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectSpec(spec)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isLocked
                    ? "bg-[#0B0C0E] border-[#23272F] opacity-55 cursor-not-allowed"
                    : isSelected
                    ? "bg-rose-500/10 border-rose-500 text-zinc-100 cursor-pointer"
                    : "bg-[#14161A] border-[#23272F] hover:bg-[#1A1D24] text-zinc-200 cursor-pointer"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold flex items-center gap-1.5">
                      {spec}
                      {isLocked && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Entrada em Nível 1 de {spec}
                    </p>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" />}
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#0B0C0E] border border-[#23272F] text-rose-300">
                    +{info.hpPerLevel} PV ({info.hitDie})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0B0C0E] border border-[#23272F] text-sky-300">
                    {spec === "Restringido" ? "+4 Estamina" : `+${info.pePerLevel} PE`}
                  </span>
                </div>

                {!check.allowed && (
                  <p className="mt-2 text-[10px] text-amber-300 flex items-start gap-1 leading-snug">
                    <ShieldAlert className="w-3 h-3 shrink-0 mt-0.5" />
                    <span>{check.reason}</span>
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAllInfo((v) => !v)}
          className="text-[11px] text-zinc-400 hover:text-zinc-200 underline underline-offset-2 cursor-pointer"
        >
          {showAllInfo ? "Ocultar regras de multiclasse" : "Como funciona a Multiclasse (p. 47)?"}
        </button>
        {showAllInfo && (
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-[11px] text-zinc-400 leading-relaxed space-y-1">
            <p>• Exige 16+ em um atributo chave da nova especialização.</p>
            <p>• Ao entrar no Nível 1 da 2ª classe, você ganha PV subsequente, PE da nova classe (sem somar o modificador de atributo no PE inicial da 2ª classe) e apenas a Habilidade Base — sem novos treinamentos nem habilidade extra nesse nível.</p>
            <p>• Restringido e Corpo Amaldiçoado Mutante não podem realizar multiclasse. Origem Sem Técnica não pode fazer multiclasse em Especialista em Técnica (p. 37).</p>
          </div>
        )}
      </div>
    </div>
  );
}
