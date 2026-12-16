"use client";

import { AttributeKey, Specialization } from "@/systems/feiticeiros-e-maldicoes";
import { RotateCcw, Wand2 } from "lucide-react";

interface FixedValuesBarProps {
  specialization: Specialization;
  baseAttributes: Record<AttributeKey, number>;
  onAssignValue: (key: AttributeKey, val: number) => void;
  onReset: () => void;
  onApplySuggested: () => void;
}

const FIXED_POOL = [15, 14, 13, 12, 10, 8];

export function FixedValuesBar({
  specialization,
  baseAttributes,
  onReset,
  onApplySuggested,
}: FixedValuesBarProps) {
  const usedMap = new Map<number, AttributeKey>();
  (Object.entries(baseAttributes) as [AttributeKey, number][]).forEach(([attr, val]) => {
    if (val > 0) {
      usedMap.set(val, attr);
    }
  });

  const remainingCount = FIXED_POOL.filter((v) => !usedMap.has(v)).length;

  return (
    <div className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-200">Valores Fixos do Livro:</span>
          <span className="text-[11px] text-zinc-400">
            {remainingCount === 0
              ? "✓ Todos os 6 valores distribuídos!"
              : `${remainingCount} valor(es) restante(s) para alocar`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApplySuggested}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-[11px] transition-colors cursor-pointer"
          >
            <Wand2 className="w-3 h-3" /> Sugestão ({specialization})
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 text-[11px] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Limpar
          </button>
        </div>
      </div>

      {/* Pílulas de valores */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {FIXED_POOL.map((val) => {
          const usedAttr = usedMap.get(val);
          const isUsed = !!usedAttr;

          return (
            <div
              key={val}
              className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-all flex items-center gap-1.5 ${
                isUsed
                  ? "bg-[#0B0C0E]/60 border-[#23272F] text-zinc-500 opacity-60 line-through"
                  : "bg-[#0B0C0E] border-rose-500/40 text-zinc-100 shadow-xs"
              }`}
            >
              <span>{val}</span>
              {isUsed && (
                <span className="text-[10px] font-normal no-underline text-zinc-400">
                  ({usedAttr})
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
