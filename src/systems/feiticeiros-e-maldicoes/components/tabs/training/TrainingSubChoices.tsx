"use client";

import { useState } from "react";
import { FMCharacterData, SKILLS_LIST } from "@/systems/feiticeiros-e-maldicoes";
import type { TrainingLineDef } from "@/systems/feiticeiros-e-maldicoes";
import { WEAPONS_CATALOG } from "../../../data/equipment";
import { CustomSelect } from "@/core/ui";

type TrainingProgress = NonNullable<FMCharacterData["trainings"][string]>;

interface TrainingSubChoicesProps {
  line: TrainingLineDef;
  data: FMCharacterData;
  progress: TrainingProgress;
  usedTargets?: string[];
  onUpdateProgress: (patch: Partial<TrainingProgress>) => void;
}

const APTITUDE_OPTIONS = [
  { value: "aura", label: "Aura" },
  { value: "control", label: "Controle e Leitura" },
  { value: "barrier", label: "Barreiras" },
  { value: "domain", label: "Domínio" },
  { value: "rct", label: "Energia Reversa" },
];

export function TrainingSubChoices({
  line,
  data,
  progress,
  usedTargets = [],
  onUpdateProgress,
}: TrainingSubChoicesProps) {
  const [customWeaponMode, setCustomWeaponMode] = useState(false);

  if (!line.subChoiceType) return null;

  if (line.subChoiceType === "weapon") {
    const usedSet = new Set(usedTargets.map((t) => t.toLowerCase()));
    const sheetWeapons = (data.weapons || []).map((w) => ({
      value: w.name,
      label: w.name,
      sublabel: `Na ficha • ${w.damage}`,
      disabled: usedSet.has(w.name.toLowerCase()),
    }));
    const sheetNames = new Set(sheetWeapons.map((w) => w.value.toLowerCase()));
    const catalogWeapons = WEAPONS_CATALOG.filter((w) => !sheetNames.has(w.name.toLowerCase())).map((w) => ({
      value: w.name,
      label: w.name,
      sublabel: `${w.category} • ${w.damage}`,
      disabled: usedSet.has(w.name.toLowerCase()),
    }));
    const allOptions = [
      ...sheetWeapons,
      ...catalogWeapons,
      { value: "__custom__", label: "Outra arma (digitar nome)...", sublabel: "Customizada" },
    ];
    const isCustomValue =
      customWeaponMode ||
      (Boolean(progress.targetLabel) && !allOptions.some((o) => o.value === progress.targetLabel));

    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Arma Escolhida para Manejo {progress.stage1 ? "(Travada após 1ª Etapa)" : ""}
        </span>
        <CustomSelect<string>
          value={isCustomValue ? "__custom__" : progress.targetLabel || ""}
          title="Selecionar Arma"
          placeholder="Escolha uma arma da ficha ou catálogo..."
          className="w-full"
          disabled={progress.stage1}
          onChange={(val) => {
            if (val === "__custom__") {
              setCustomWeaponMode(true);
              onUpdateProgress({ targetLabel: "" });
            } else {
              setCustomWeaponMode(false);
              onUpdateProgress({ targetLabel: val });
            }
          }}
          options={allOptions}
        />
        {isCustomValue && (
          <input
            type="text"
            value={progress.targetLabel || ""}
            disabled={progress.stage1}
            onChange={(e) => onUpdateProgress({ targetLabel: e.target.value })}
            placeholder="Digite o nome da arma..."
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-xs text-zinc-200 disabled:opacity-50"
          />
        )}
      </div>
    );
  }

  if (line.subChoiceType === "skill") {
    const usedSet = new Set(usedTargets.map((t) => t.toLowerCase()));
    const skillOptions = SKILLS_LIST.filter((s) => !s.isSavingThrow).map((s) => ({
      value: s.name,
      label: s.name,
      sublabel: usedSet.has(s.name.toLowerCase()) ? `${s.attribute} • Já treinada em outro bloco` : s.attribute,
      disabled: usedSet.has(s.name.toLowerCase()),
    }));

    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Perícia Escolhida {progress.stage1 ? "(Travada após 1ª Etapa)" : ""}
        </span>
        <CustomSelect<string>
          value={progress.targetLabel || ""}
          title="Selecionar Perícia"
          placeholder="Escolha a perícia para treinar..."
          className="w-full"
          disabled={progress.stage1}
          onChange={(val) => onUpdateProgress({ targetLabel: val })}
          options={skillOptions}
        />
      </div>
    );
  }

  if (line.subChoiceType === "aptitude") {
    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Aptidão +1 ao Completar (Máx. 5 — p. 366)
        </span>
        <CustomSelect<string>
          value={progress.aptitudeChoice || "aura"}
          title="Selecionar Aptidão"
          className="w-full"
          disabled={progress.stage4}
          onChange={(val) => onUpdateProgress({ aptitudeChoice: val })}
          options={APTITUDE_OPTIONS}
        />
      </div>
    );
  }

  if (line.subChoiceType === "physicalAttrs") {
    const phys = progress.physicalBonus || { FOR: 2, DEX: 0, CON: 0 };
    const total = (phys.FOR || 0) + (phys.DEX || 0) + (phys.CON || 0);

    function setAttr(key: "FOR" | "DEX" | "CON", val: number) {
      const clamped = Math.max(0, Math.min(2, val));
      const others = (["FOR", "DEX", "CON"] as const)
        .filter((k) => k !== key)
        .reduce((acc, k) => acc + (phys[k] || 0), 0);
      if (others + clamped > 2) return;
      onUpdateProgress({ physicalBonus: { ...phys, [key]: clamped } });
    }

    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          2ª Etapa: +2 Pontos Físicos ({total}/2)
        </span>
        <div className="grid grid-cols-3 gap-2 text-center">
          {(["FOR", "DEX", "CON"] as const).map((k) => (
            <div key={k} className="p-1.5 rounded-lg bg-[#14161A] border border-[#23272F]">
              <span className="text-[10px] font-bold text-zinc-400 block">{k}</span>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <button
                  type="button"
                  disabled={progress.stage2 || (phys[k] || 0) <= 0}
                  onClick={() => setAttr(k, (phys[k] || 0) - 1)}
                  className="w-5 h-5 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold text-zinc-200 disabled:opacity-30 cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-mono font-bold text-amber-300">+{phys[k] || 0}</span>
                <button
                  type="button"
                  disabled={progress.stage2 || total >= 2}
                  onClick={() => setAttr(k, (phys[k] || 0) + 1)}
                  className="w-5 h-5 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold text-zinc-200 disabled:opacity-30 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
