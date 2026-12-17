"use client";

import { FMCharacterData, SKILLS_LIST } from "@/systems/feiticeiros-e-maldicoes";
import type { TrainingLineDef } from "@/systems/feiticeiros-e-maldicoes";
import { CustomSelect } from "@/core/ui";

type TrainingProgress = NonNullable<FMCharacterData["trainings"][string]>;

interface TrainingSubChoicesProps {
  line: TrainingLineDef;
  data: FMCharacterData;
  progress: TrainingProgress;
  onUpdateProgress: (patch: Partial<TrainingProgress>) => void;
}

const APTITUDE_OPTIONS = [
  { value: "aura", label: "Aura" },
  { value: "control", label: "Controle e Leitura" },
  { value: "barrier", label: "Barreiras" },
  { value: "domain", label: "Domínio" },
  { value: "rct", label: "Energia Reversa" },
  { value: "special", label: "Especiais" },
];

export function TrainingSubChoices({
  line,
  data,
  progress,
  onUpdateProgress,
}: TrainingSubChoicesProps) {
  if (!line.subChoiceType) return null;

  if (line.subChoiceType === "weapon") {
    const weaponOptions = (data.weapons || []).map((w) => ({
      value: w.name,
      label: w.name,
      sublabel: w.damage,
    }));

    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Arma Escolhida para Manejo
        </span>
        {weaponOptions.length > 0 ? (
          <CustomSelect<string>
            value={progress.targetLabel || ""}
            title="Selecionar Arma"
            placeholder="Escolha uma arma da ficha..."
            className="w-full"
            disabled={progress.stage1}
            onChange={(val) => onUpdateProgress({ targetLabel: val })}
            options={weaponOptions}
          />
        ) : (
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
    const skillOptions = SKILLS_LIST.filter((s) => !s.isSavingThrow).map((s) => ({
      value: s.name,
      label: s.name,
      sublabel: s.attribute,
    }));

    return (
      <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Perícia Escolhida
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
          Aptidão +1 ao Completar (Bônus Completo)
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
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            2ª Etapa: +2 Pontos Físicos ({total}/2)
          </span>
        </div>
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
