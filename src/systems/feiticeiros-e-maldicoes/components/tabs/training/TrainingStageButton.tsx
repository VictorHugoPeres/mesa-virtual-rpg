"use client";

import type { FMCharacterData, TrainingStageDef } from "@/systems/feiticeiros-e-maldicoes";
import { Check, Lock } from "lucide-react";

interface TrainingStageButtonProps {
  stageDef: TrainingStageDef;
  isDone: boolean;
  canToggle: boolean;
  lockReason?: string;
  data: FMCharacterData;
  onToggle: () => void;
}

export function TrainingStageButton({
  stageDef,
  isDone,
  canToggle,
  lockReason,
  data,
  onToggle,
}: TrainingStageButtonProps) {
  const req = stageDef.checkRequirement ? stageDef.checkRequirement(data) : { ok: true };
  const blockedByReq = !isDone && !req.ok;
  const disabled = !canToggle || blockedByReq;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      title={blockedByReq ? req.reason : lockReason}
      className={`w-full text-left p-2.5 rounded-xl border transition-all ${
        isDone
          ? "bg-emerald-950/25 border-emerald-500/40 text-zinc-100 cursor-pointer hover:bg-emerald-950/35"
          : disabled
            ? "bg-[#0B0C0E]/50 border-[#23272F]/60 opacity-55 cursor-not-allowed"
            : "bg-[#0B0C0E] border-[#23272F] hover:border-rose-500/50 hover:bg-[#1A1D24] cursor-pointer"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
              isDone
                ? "bg-emerald-500 border-emerald-400 text-black"
                : "bg-[#14161A] border-[#23272F]"
            }`}
          >
            {isDone ? (
              <Check className="w-3 h-3 stroke-[3]" />
            ) : blockedByReq || !canToggle ? (
              <Lock className="w-2.5 h-2.5 text-zinc-500" />
            ) : null}
          </span>
          <span className="text-xs font-bold text-zinc-100">
            {stageDef.stage}ª Etapa
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#14161A] border border-[#23272F] text-rose-300">
            {stageDef.focusCost} {stageDef.focusCost === 1 ? "Foco" : "Focos"}
          </span>
        </div>

        {stageDef.requirementText !== "—" && (
          <span
            className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              req.ok || isDone
                ? "bg-[#14161A] border-[#23272F] text-zinc-400"
                : "bg-rose-950/50 border-rose-800/50 text-rose-300"
            }`}
          >
            Req: {stageDef.requirementText}
          </span>
        )}
      </div>

      <p className="text-[11px] text-zinc-300 leading-snug pl-5.5">
        {stageDef.effectText}
      </p>
    </button>
  );
}
