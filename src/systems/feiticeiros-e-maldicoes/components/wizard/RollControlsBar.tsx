"use client";

import { useState } from "react";
import { Dices, PenLine } from "lucide-react";
import { PhysicalDiceInput } from "./PhysicalDiceInput";

interface RollControlsBarProps {
  rolledPool: number[];
  onRollAll: () => void;
  onApplyPool: (pool: number[]) => void;
}

export function RollControlsBar({
  rolledPool,
  onRollAll,
  onApplyPool,
}: RollControlsBarProps) {
  const [subMode, setSubMode] = useState<"app" | "physical">("app");

  return (
    <div className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2.5 text-xs">
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0B0C0E] border border-[#23272F]">
        <button
          type="button"
          onClick={() => {
            if (subMode === "app" || rolledPool.length === 0) {
              onRollAll();
            }
            setSubMode("app");
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            subMode === "app"
              ? "bg-rose-600 hover:bg-rose-500 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Dices className="w-3.5 h-3.5" />
          {subMode === "app" && rolledPool.length > 0 ? "Rolar Novamente" : "Rolar no App"}
        </button>

        <button
          type="button"
          onClick={() => setSubMode("physical")}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            subMode === "physical"
              ? "bg-rose-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <PenLine className="w-3.5 h-3.5" /> Dados Físicos da Mesa
        </button>
      </div>

      {subMode === "physical" ? (
        <PhysicalDiceInput currentPool={rolledPool} onApplyPool={onApplyPool} />
      ) : rolledPool.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#23272F]">
          <span className="text-[11px] text-zinc-400">Valores obtidos:</span>
          <div className="flex gap-1.5 flex-wrap">
            {rolledPool.map((v, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md bg-[#0B0C0E] border border-[#23272F] text-zinc-100 font-mono font-bold text-xs"
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
