"use client";

import {
  ATTRIBUTE_KEYS,
  AttributeKey,
  SKILLS_LIST,
} from "@/systems/feiticeiros-e-maldicoes";
import type { WizardState } from "./wizardTypes";

export function checkFeatPrerequisite(
  featId: string,
  attrs?: Record<AttributeKey, number>
): { ok: boolean; reason?: string } {
  if (!attrs) return { ok: true };
  switch (featId) {
    case "atleta_nato":
      return attrs.FOR >= 13 || attrs.DEX >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige FOR 13+ ou DEX 13+" };
    case "mente_focada":
      return attrs.INT >= 13 || attrs.SAB >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige INT 13+ ou SAB 13+" };
    case "reflexos_rapidos":
      return attrs.DEX >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige DEX 13+" };
    case "tolerancia_dor":
      return attrs.CON >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige CON 13+" };
    case "olhos_atentos":
      return attrs.SAB >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige SAB 13+" };
    case "presenca_imponente":
      return attrs.PRE >= 13
        ? { ok: true }
        : { ok: false, reason: "Exige PRE 13+" };
    default:
      return { ok: true };
  }
}

interface Level1FeatSubChoiceProps {
  featId: string;
  baseAttrs?: Record<AttributeKey, number>;
  trainedSkills?: string[];
  choice?: WizardState["level1FeatChoice"];
  onChangeChoice: (next: NonNullable<WizardState["level1FeatChoice"]>) => void;
}

export function Level1FeatSubChoice({
  featId,
  baseAttrs,
  trainedSkills = [],
  choice,
  onChangeChoice,
}: Level1FeatSubChoiceProps) {
  if (featId === "incremento_atributo") {
    const mode = choice?.mode === "plus1" ? "plus1" : "plus2";
    const attrs = choice?.attrs || [];

    function handleSelectAttr(attr: AttributeKey) {
      if (mode === "plus2") {
        onChangeChoice({ mode: "plus2", attrs: [attr] });
        return;
      }
      if (attrs.includes(attr)) {
        onChangeChoice({ mode: "plus1", attrs: attrs.filter((a) => a !== attr) });
      } else if (attrs.length < 2) {
        onChangeChoice({ mode: "plus1", attrs: [...attrs, attr] });
      } else {
        onChangeChoice({ mode: "plus1", attrs: [attrs[1], attr] });
      }
    }

    return (
      <div className="mt-3 p-3 rounded-xl bg-[#14161A] border border-rose-500/40 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-zinc-100 uppercase tracking-wider">
            Distribuição: Incremento de Atributo
          </span>
          <div className="flex gap-1 p-0.5 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <button
              type="button"
              onClick={() => onChangeChoice({ mode: "plus2", attrs: attrs.slice(0, 1) })}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-md cursor-pointer ${
                mode === "plus2" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              +2 em 1 Atributo
            </button>
            <button
              type="button"
              onClick={() => onChangeChoice({ mode: "plus1", attrs: attrs.slice(0, 2) })}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-md cursor-pointer ${
                mode === "plus1" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              +1 em 2 Distintos
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {ATTRIBUTE_KEYS.map((key) => {
            const selected = attrs.includes(key);
            const cur = baseAttrs?.[key] ?? 10;
            const bonus = selected ? (mode === "plus2" ? 2 : 1) : 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectAttr(key)}
                className={`p-2 rounded-lg border text-center cursor-pointer transition-all ${
                  selected
                    ? "bg-rose-950/50 border-rose-500 text-rose-200"
                    : "bg-[#0B0C0E] border-[#23272F] text-zinc-300 hover:border-zinc-500"
                }`}
              >
                <span className="block text-[10px] font-bold">{key}</span>
                <span className="block text-[11px] font-mono mt-0.5">
                  {cur}{bonus > 0 ? ` → ${cur + bonus}` : ""}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-zinc-400">
          {mode === "plus2"
            ? attrs.length === 1
              ? `Selecionado: +2 em ${attrs[0]}.`
              : "Escolha 1 atributo para receber +2."
            : attrs.length === 2
              ? `Selecionados: +1 em ${attrs[0]} e +1 em ${attrs[1]}.`
              : `Escolha ${2 - attrs.length} atributo(s) distinto(s) para receber +1.`}
        </p>
      </div>
    );
  }

  if (featId === "especialista_pericia") {
    const mode = choice?.mode === "expert" ? "expert" : "trained";
    const skills = choice?.skills || [];
    const options =
      mode === "expert"
        ? SKILLS_LIST.filter((s) => !s.isSavingThrow && trainedSkills.includes(s.name))
        : SKILLS_LIST.filter((s) => !s.isSavingThrow && !trainedSkills.includes(s.name));

    function toggleSkill(skillName: string) {
      if (mode === "expert") {
        onChangeChoice({ mode: "expert", skills: [skillName] });
        return;
      }
      if (skills.includes(skillName)) {
        onChangeChoice({ mode: "trained", skills: skills.filter((s) => s !== skillName) });
      } else if (skills.length < 2) {
        onChangeChoice({ mode: "trained", skills: [...skills, skillName] });
      } else {
        onChangeChoice({ mode: "trained", skills: [skills[1], skillName] });
      }
    }

    return (
      <div className="mt-3 p-3 rounded-xl bg-[#14161A] border border-rose-500/40 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-zinc-100 uppercase tracking-wider">
            Escolha: Especialista em Perícia
          </span>
          <div className="flex gap-1 p-0.5 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <button
              type="button"
              onClick={() => onChangeChoice({ mode: "trained", skills: [] })}
              className={`px-2 py-1 text-[10px] font-bold rounded-md cursor-pointer ${
                mode === "trained" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Treinar 2 Perícias
            </button>
            <button
              type="button"
              onClick={() => onChangeChoice({ mode: "expert", skills: [] })}
              className={`px-2 py-1 text-[10px] font-bold rounded-md cursor-pointer ${
                mode === "expert" ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Mestre em 1 Treinada
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
          {options.map((s) => {
            const active = skills.includes(s.name);
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => toggleSkill(s.name)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                  active
                    ? "bg-rose-950/50 border-rose-500 text-rose-200"
                    : "bg-[#0B0C0E] border-[#23272F] text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-zinc-400">
          {mode === "expert"
            ? skills.length === 1
              ? `Mestre em: ${skills[0]}.`
              : "Escolha 1 perícia já treinada para virar Mestre."
            : skills.length === 2
              ? `Treinadas: ${skills[0]} e ${skills[1]}.`
              : `Escolha ${2 - skills.length} perícia(s) para receber treinamento.`}
        </p>
      </div>
    );
  }

  return null;
}
