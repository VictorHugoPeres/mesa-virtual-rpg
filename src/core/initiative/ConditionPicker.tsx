"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, Check } from "lucide-react";
import { CONDITION_LIST } from "./initiativeTypes";
import type { SystemConditionMeta } from "@/core/systems-registry/types";

interface ConditionPickerProps {
  activeConditions: string[];
  availableConditions?: readonly (string | SystemConditionMeta)[];
  onAdd: (condition: string) => void;
  onRemove: (condition: string) => void;
}

export function ConditionPicker({
  activeConditions,
  availableConditions,
  onAdd,
  onRemove,
}: ConditionPickerProps) {
  const conditions = (availableConditions ?? CONDITION_LIST).map((c) =>
    typeof c === "string" ? c : c.name
  );
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function handleAddCustom(e: React.FormEvent) {
    e.preventDefault();
    const val = custom.trim();
    if (!val) return;
    if (!activeConditions.includes(val)) {
      onAdd(val);
    }
    setCustom("");
  }

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-1.5">
      {activeConditions.map((c) => (
        <span
          key={c}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/25"
        >
          {c}
          <button
            type="button"
            onClick={() => onRemove(c)}
            className="hover:text-white cursor-pointer"
            title={`Remover condição ${c}`}
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
          open
            ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
            : "bg-[#0B0C0E] border-[#23272F] text-zinc-300 hover:text-white hover:bg-[#1A1D24]"
        }`}
        title="Adicionar ou remover condição (F&M v2.5)"
      >
        <Plus className="w-3 h-3" />
        <span>Cond.</span>
      </button>

      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 z-40 w-64 bg-[#14161A] border border-[#23272F] rounded-xl shadow-2xl p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Condições (F&M v2.5)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              title="Fechar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto pr-0.5">
            {conditions.map((cond) => {
              const isActive = activeConditions.includes(cond);
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => (isActive ? onRemove(cond) : onAdd(cond))}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
                      : "bg-[#0B0C0E] border-[#23272F] text-zinc-300 hover:bg-[#1A1D24] hover:text-white"
                  }`}
                >
                  {isActive && <Check className="w-3 h-3 text-amber-300" />}
                  {cond}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddCustom} className="flex items-center gap-1.5 pt-2 border-t border-[#23272F]">
            <input
              type="text"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Outra condição..."
              className="flex-1 min-w-0 px-2 py-1 text-[11px] rounded-lg bg-[#0B0C0E] border border-[#23272F] text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/60"
            />
            <button
              type="submit"
              disabled={!custom.trim()}
              className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white cursor-pointer whitespace-nowrap"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
