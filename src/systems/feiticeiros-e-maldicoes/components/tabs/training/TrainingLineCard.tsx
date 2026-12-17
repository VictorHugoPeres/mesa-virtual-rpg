"use client";

import type { FMCharacterData, TrainingLineDef } from "@/systems/feiticeiros-e-maldicoes";
import { TrainingStageButton } from "./TrainingStageButton";
import { TrainingSubChoices } from "./TrainingSubChoices";
import { CheckCircle2, Lock, Plus, Trash2, Sparkles } from "lucide-react";

type TrainingProgress = NonNullable<FMCharacterData["trainings"][string]>;

interface TrainingLineCardProps {
  instanceKey: string;
  line: TrainingLineDef;
  data: FMCharacterData;
  progress: TrainingProgress;
  usedTargets?: string[];
  isExtraInstance?: boolean;
  onToggleStage: (stage: 1 | 2 | 3 | 4) => void;
  onUpdateProgress: (patch: Partial<TrainingProgress>) => void;
  onAddRepeat?: () => void;
  onRemoveInstance?: () => void;
}

export function TrainingLineCard({
  instanceKey,
  line,
  data,
  progress,
  usedTargets,
  isExtraInstance,
  onToggleStage,
  onUpdateProgress,
  onAddRepeat,
  onRemoveInstance,
}: TrainingLineCardProps) {
  const isRestricted = data.origin === "Restringido" || data.specialization === "Restringido";
  const lineBlocked =
    (line.restrictedOnly && !isRestricted) || (line.blockedForRestricted && isRestricted);

  const stageFlags = [progress.stage1, progress.stage2, progress.stage3, progress.stage4];
  const completedCount = stageFlags.filter(Boolean).length;

  return (
    <div
      className={`p-4 rounded-xl border space-y-3 transition-all ${
        lineBlocked
          ? "bg-[#14161A]/40 border-[#23272F]/60 opacity-60"
          : progress.completed
            ? "bg-[#14161A] border-emerald-500/40 shadow-xs"
            : "bg-[#14161A] border-[#23272F]"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-zinc-100">{line.name}</h4>
            {progress.targetLabel && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                {progress.targetLabel}
              </span>
            )}
            {progress.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {lineBlocked && <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />}
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">{line.summary}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${
              progress.completed
                ? "bg-emerald-950/60 text-emerald-300 border-emerald-700/60"
                : "bg-[#0B0C0E] text-zinc-400 border-[#23272F]"
            }`}
          >
            {completedCount}/4
          </span>
          {isExtraInstance && onRemoveInstance && !progress.stage1 && (
            <button
              type="button"
              onClick={onRemoveInstance}
              className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 cursor-pointer"
              title={`Remover instância (${instanceKey})`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {lineBlocked ? (
        <p className="text-[11px] text-amber-400/90 bg-[#0B0C0E] border border-[#23272F] rounded-lg px-3 py-2">
          {line.restrictedOnly
            ? "Exclusivo para personagens com Origem/Especialização Restringido."
            : "Indisponível para Restringidos (Restrição Celestial absoluta)."}
        </p>
      ) : (
        <>
          <TrainingSubChoices
            line={line}
            data={data}
            progress={progress}
            usedTargets={usedTargets}
            onUpdateProgress={onUpdateProgress}
          />

          <div className="space-y-1.5">
            {line.stages.map((st, idx) => {
              const isDone = stageFlags[idx];
              const prevDone = idx === 0 ? true : stageFlags[idx - 1];
              const nextDone = idx === 3 ? false : stageFlags[idx + 1];
              // Sequencial: marca N apenas se N-1 concluída; desmarca N apenas se N+1 não estiver marcada
              const canToggle = isDone ? !nextDone : prevDone;
              const lockReason = isDone
                ? "Desmarque a etapa posterior primeiro"
                : "Conclua a etapa anterior primeiro";

              return (
                <TrainingStageButton
                  key={st.stage}
                  stageDef={st}
                  isDone={isDone}
                  canToggle={canToggle}
                  lockReason={lockReason}
                  data={data}
                  onToggle={() => onToggleStage(st.stage)}
                />
              );
            })}
          </div>

          <div
            className={`p-2.5 rounded-xl border text-[11px] leading-relaxed ${
              progress.completed
                ? "bg-emerald-950/25 border-emerald-500/40 text-emerald-200"
                : "bg-[#0B0C0E] border-[#23272F] text-zinc-400"
            }`}
          >
            <strong className="inline-flex items-center gap-1 text-zinc-200 mr-1">
              <Sparkles className="w-3 h-3 text-rose-400" /> Bônus Completo:
            </strong>
            {line.completeBenefit}
          </div>

          {line.repeatable && onAddRepeat && (
            <button
              type="button"
              onClick={onAddRepeat}
              className="w-full py-1.5 px-3 rounded-xl bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-rose-400" />
              Repetir {line.id === "manejo_arma" ? "Manejo de Arma" : "Treino de Perícia"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
