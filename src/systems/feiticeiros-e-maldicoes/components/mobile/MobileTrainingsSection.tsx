"use client";

import {
  FMCharacterData,
  TRAINING_LINES_DATA,
  getBaseTrainingId,
} from "@/systems/feiticeiros-e-maldicoes";
import { Dumbbell, CheckCircle2 } from "lucide-react";

interface MobileTrainingsSectionProps {
  sheet: FMCharacterData;
}

export function MobileTrainingsSection({ sheet }: MobileTrainingsSectionProps) {
  const entries = Object.entries(sheet.trainings || {}).filter(
    ([, p]) => p && (p.stage1 || p.stage2 || p.stage3 || p.stage4 || p.completed)
  );

  if (entries.length === 0) return null;

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
        <Dumbbell className="w-3.5 h-3.5 text-rose-500" />
        Treinamentos ({entries.length})
      </span>

      <div className="space-y-2">
        {entries.map(([key, prog]) => {
          const line = TRAINING_LINES_DATA.find((l) => l.id === getBaseTrainingId(key));
          if (!line) return null;
          const count = [prog.stage1, prog.stage2, prog.stage3, prog.stage4].filter(Boolean).length;

          return (
            <div
              key={key}
              className={`p-3 rounded-2xl bg-[#14161A] border space-y-1 text-xs ${
                prog.completed ? "border-emerald-500/40" : "border-[#23272F]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-bold text-zinc-100 truncate">{line.name}</span>
                  {prog.targetLabel && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 shrink-0">
                      {prog.targetLabel}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 flex items-center gap-1 ${
                    prog.completed
                      ? "bg-emerald-950/60 text-emerald-300 border-emerald-700/60"
                      : "bg-[#0B0C0E] text-zinc-300 border-[#23272F]"
                  }`}
                >
                  {prog.completed && <CheckCircle2 className="w-3 h-3" />}
                  {count}/4
                </span>
              </div>

              {prog.completed && (
                <p className="text-[11px] text-emerald-300/90 leading-snug">
                  <strong>Completo:</strong> {line.completeBenefit}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
