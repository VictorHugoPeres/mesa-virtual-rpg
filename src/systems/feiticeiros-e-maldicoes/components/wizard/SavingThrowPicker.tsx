"use client";

import { Specialization } from "@/systems/feiticeiros-e-maldicoes";
import { Shield, Check } from "lucide-react";

interface SavingThrowPickerProps {
  specialization: Specialization;
  chosenTR?: string;
  onSelectTR: (tr: string) => void;
}

const TR_INFO: Record<string, { attr: string; desc: string }> = {
  Fortitude: {
    attr: "CON",
    desc: "Vigor e resistência do corpo: suporta venenos, doenças, exaustão, empurrões e impactos físicos internos.",
  },
  Reflexos: {
    attr: "DES",
    desc: "Agilidade de reação física: esquiva rápido de explosões, ataques em área, armadilhas e quedas.",
  },
  Astúcia: {
    attr: "INT",
    desc: "Agilidade de raciocínio e lógica: evita cair em fintas, ilusões, distrações ou ter a mente sobrecarregada por excesso de informação (ex: Vazio Imensurável).",
  },
  Vontade: {
    attr: "SAB",
    desc: "Firmeza emocional e força de espírito: resiste a pavor, auras aterrorizantes, encantamentos, controle mental e comandos à força (ex: Fala Amaldiçoada).",
  },
  Integridade: {
    attr: "CON",
    desc: "Resiste a ataques diretos à alma.",
  },
};

const TR_OPTIONS: Record<Specialization, { auto?: string[]; choices?: string[] }> = {
  Lutador: { choices: ["Fortitude", "Reflexos"] },
  "Especialista em Combate": { choices: ["Fortitude", "Reflexos"] },
  "Especialista em Técnica": { choices: ["Astúcia", "Vontade"] },
  Controlador: { choices: ["Astúcia", "Vontade"] },
  Suporte: { choices: ["Astúcia", "Vontade"] },
  Restringido: { auto: ["Fortitude", "Reflexos"] },
};

export function SavingThrowPicker({
  specialization,
  chosenTR,
  onSelectTR,
}: SavingThrowPickerProps) {
  const config = TR_OPTIONS[specialization] || { choices: ["Fortitude", "Reflexos"] };

  if (config.auto) {
    return (
      <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-amber-900/40 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-zinc-200 block">
                Testes de Resistência Automáticos (Voto Celestial)
              </span>
              <span className="text-[11px] text-zinc-400">
                {config.auto.join(" e ")} (ambos treinados no 1º Nível).
              </span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/60 text-amber-300 whitespace-nowrap shrink-0">
            Automático
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {config.auto.map((tr) => (
            <div key={tr} className="p-2 rounded-lg bg-[#14161A] border border-[#23272F] text-[11px]">
              <span className="font-bold text-amber-300">TR de {tr} ({TR_INFO[tr]?.attr})</span>
              <p className="text-zinc-400 mt-0.5 leading-snug">{TR_INFO[tr]?.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const choices = config.choices || ["Fortitude", "Reflexos"];
  const current = chosenTR || choices[0];

  return (
    <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-2.5">
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Teste de Resistência (TR da Especialização)
            </span>
          </div>
          <span className="text-[10px] text-zinc-400 font-mono bg-[#14161A] border border-[#23272F] px-2 py-0.5 rounded whitespace-nowrap shrink-0">
            1 Obrigatório
          </span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">
          Sucesso no TR evita condições e reduz o dano à metade (Feitiços Nv. 0 e Sucesso Crítico sendo Mestre anulam 100%).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {choices.map((tr) => {
          const isSelected = current === tr;
          const info = TR_INFO[tr];
          return (
            <button
              key={tr}
              type="button"
              onClick={() => onSelectTR(tr)}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer space-y-1 ${
                isSelected
                  ? "bg-rose-500/10 border-rose-500 text-zinc-100 ring-1 ring-rose-500/40"
                  : "bg-[#14161A] border-[#23272F] text-zinc-300 hover:text-white hover:border-zinc-500"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  TR de {tr}{" "}
                  <span className="text-[10px] font-mono text-zinc-400">({info?.attr})</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
              </div>
              {info && (
                <p className="text-[11px] text-zinc-400 leading-snug font-normal">
                  {info.desc}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
