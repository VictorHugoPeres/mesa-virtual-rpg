"use client";

import { EnchantmentDef, ToolTargetType } from "../../../data";

interface CursedToolEnchantmentListProps {
  targetType: ToolTargetType;
  enchantmentPool: EnchantmentDef[];
  selectedEnchIds: string[];
  maxEnchantments: number;
  ownerBT: number;
  onToggleEnchantment: (id: string) => void;
}

export function CursedToolEnchantmentList({
  targetType,
  enchantmentPool,
  selectedEnchIds,
  maxEnchantments,
  ownerBT,
  onToggleEnchantment,
}: CursedToolEnchantmentListProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-zinc-400">
          Encantamentos de {targetType} ({enchantmentPool.length} oficiais)
        </span>
        {maxEnchantments === 0 && (
          <span className="text-[11px] text-amber-400">
            {targetType} de 4° Grau não possui vaga de encantamento (apenas bônus base).
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {enchantmentPool.map((ench) => {
          const selected = selectedEnchIds.includes(ench.id);
          const disabled = !selected && selectedEnchIds.length >= maxEnchantments;
          return (
            <button
              key={ench.id}
              type="button"
              disabled={disabled}
              onClick={() => onToggleEnchantment(ench.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                selected
                  ? "bg-rose-950/25 border-rose-500/50 cursor-pointer"
                  : disabled
                  ? "bg-[#0B0C0E]/40 border-white/5 opacity-45 cursor-not-allowed"
                  : "bg-[#0B0C0E] border-[#23272F] hover:border-white/20 cursor-pointer"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-zinc-100">{ench.name}</span>
                {ench.usesCharges && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-sky-950/60 text-sky-300 border border-sky-800/40">
                    Cargas ({ownerBT})
                  </span>
                )}
              </div>
              {ench.prerequisite && (
                <span className="text-[10px] text-amber-400/90 block mt-0.5">
                  Req: {ench.prerequisite}
                </span>
              )}
              <p className="text-[11px] text-zinc-400 mt-1 leading-snug">{ench.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
