"use client";

import { useState } from "react";
import {
  FMCharacterData,
  TRAINING_LINES_DATA,
  getBaseTrainingId,
  applyTrainingStageEffect,
} from "@/systems/feiticeiros-e-maldicoes";
import { useDialog } from "@/core/ui";
import { TrainingLineCard } from "./training/TrainingLineCard";
import { Dumbbell, Flame, Plus, Minus, RotateCcw } from "lucide-react";

interface TabTrainingProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

const DEFAULT_PROGRESS = {
  stage1: false,
  stage2: false,
  stage3: false,
  stage4: false,
  completed: false,
};

export function TabTraining({ data, onChange }: TabTrainingProps) {
  const { toast } = useDialog();
  const [autoSpendFocus, setAutoSpendFocus] = useState(true);
  const trainings = data.trainings || {};
  const focusCount = data.interludeFocus ?? 2;

  function adjustFocus(delta: number) {
    onChange((prev) => ({
      ...prev,
      interludeFocus: Math.max(0, (prev.interludeFocus ?? 2) + delta),
    }));
  }

  function updateProgress(
    instanceKey: string,
    patch: Partial<NonNullable<FMCharacterData["trainings"][string]>>
  ) {
    onChange((prev) => ({
      ...prev,
      trainings: {
        ...prev.trainings,
        [instanceKey]: {
          ...(prev.trainings[instanceKey] || DEFAULT_PROGRESS),
          ...patch,
        },
      },
    }));
  }

  function handleToggleStage(instanceKey: string, stage: 1 | 2 | 3 | 4) {
    const baseId = getBaseTrainingId(instanceKey);
    const line = TRAINING_LINES_DATA.find((l) => l.id === baseId);
    if (!line) return;

    const cur = trainings[instanceKey] || DEFAULT_PROGRESS;
    const stageKey = `stage${stage}` as "stage1" | "stage2" | "stage3" | "stage4";
    const adding = !cur[stageKey];
    const cost = line.stages[stage - 1].focusCost;

    if (adding && line.subChoiceType === "weapon" && !cur.targetLabel?.trim()) {
      toast.warning("Escolha ou informe qual arma deseja treinar antes de iniciar.");
      return;
    }
    if (adding && line.subChoiceType === "skill" && !cur.targetLabel?.trim()) {
      toast.warning("Escolha qual perícia deseja treinar antes de iniciar.");
      return;
    }
    if (adding && autoSpendFocus && focusCount < cost) {
      toast.warning(`Focos insuficientes: a ${stage}ª etapa exige ${cost} Foco(s) (você tem ${focusCount}).`);
      return;
    }

    let effectMsg: string | null = null;

    onChange((prev) => {
      const prevProg = { ...(prev.trainings[instanceKey] || DEFAULT_PROGRESS) };
      prevProg[stageKey] = adding;
      prevProg.completed = Boolean(
        prevProg.stage1 && prevProg.stage2 && prevProg.stage3 && prevProg.stage4
      );

      const cloned: FMCharacterData = {
        ...prev,
        trainings: { ...prev.trainings, [instanceKey]: prevProg },
      };

      if (autoSpendFocus) {
        cloned.interludeFocus = Math.max(0, (prev.interludeFocus ?? 2) + (adding ? -cost : cost));
      }

      effectMsg = applyTrainingStageEffect(cloned, instanceKey, stage, adding, prevProg);
      return cloned;
    });

    if (effectMsg) {
      toast.success(`${line.name}: ${effectMsg}`);
    } else {
      toast.info(`${line.name}: ${stage}ª Etapa ${adding ? "concluída" : "desmarcada"}.`);
    }
  }

  function handleAddRepeat(baseId: string) {
    let n = 2;
    while (trainings[`${baseId}__${n}`]) n += 1;
    updateProgress(`${baseId}__${n}`, { ...DEFAULT_PROGRESS });
  }

  function handleRemoveInstance(instanceKey: string) {
    onChange((prev) => {
      const next = { ...prev.trainings };
      delete next[instanceKey];
      return { ...prev, trainings: next };
    });
  }

  // Monta lista combinando as 11 linhas base + instâncias repetidas
  const cards: { key: string; line: (typeof TRAINING_LINES_DATA)[number]; isExtra: boolean }[] = [];
  for (const line of TRAINING_LINES_DATA) {
    cards.push({ key: line.id, line, isExtra: false });
    if (line.repeatable) {
      const extras = Object.keys(trainings)
        .filter((k) => k.startsWith(`${line.id}__`))
        .sort();
      for (const extraKey of extras) {
        cards.push({ key: extraKey, line, isExtra: true });
      }
    }
  }

  return (
    <div className="space-y-5">
      {/* Barra de Focos de Interlúdio (Cap. 13, p. 336–338) */}
      <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-rose-500" />
              Treinamentos & Interlúdios (v2.5)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Cada cena de Interlúdio concede 2 Focos por padrão. Etapas 1–3 custam 1 Foco; 4ª Etapa custa 2 Focos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B0C0E] border border-[#23272F]">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] text-zinc-400">Focos:</span>
              <button
                type="button"
                onClick={() => adjustFocus(-1)}
                className="p-0.5 rounded hover:bg-[#1A1D24] text-zinc-300 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-sm font-mono font-bold text-zinc-100 min-w-[18px] text-center">
                {focusCount}
              </span>
              <button
                type="button"
                onClick={() => adjustFocus(1)}
                className="p-0.5 rounded hover:bg-[#1A1D24] text-zinc-300 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => adjustFocus(2)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> +2 Focos (Novo Interlúdio)
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-[11px] text-zinc-400 cursor-pointer">
          <input
            type="checkbox"
            checked={autoSpendFocus}
            onChange={(e) => setAutoSpendFocus(e.target.checked)}
            className="rounded accent-rose-600"
          />
          <span>Descontar Focos automaticamente ao concluir etapa (desmarque para ajuste livre do Mestre)</span>
        </label>
      </div>

      {/* Grid das 11 Linhas Oficiais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {cards.map(({ key, line, isExtra }) => {
          const usedTargets = line.repeatable
            ? cards
                .filter((c) => c.line.id === line.id && c.key !== key)
                .map((c) => trainings[c.key]?.targetLabel || "")
                .filter(Boolean)
            : undefined;

          return (
            <TrainingLineCard
              key={key}
              instanceKey={key}
              line={line}
              data={data}
              progress={trainings[key] || DEFAULT_PROGRESS}
              usedTargets={usedTargets}
              isExtraInstance={isExtra}
              onToggleStage={(stage) => handleToggleStage(key, stage)}
              onUpdateProgress={(patch) => updateProgress(key, patch)}
              onAddRepeat={line.repeatable ? () => handleAddRepeat(line.id) : undefined}
              onRemoveInstance={isExtra ? () => handleRemoveInstance(key) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
