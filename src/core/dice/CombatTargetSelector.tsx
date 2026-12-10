"use client";

import { Crosshair, Heart } from "lucide-react";
import { CombatTarget } from "./useCombatTargets";
import type { RollKind } from "./DiceContext";

interface CombatTargetSelectorProps {
  targets: CombatTarget[];
  selectedTargetId: string | null;
  onSelectTargetId: (id: string | null) => void;
  kind?: RollKind;
}

export function CombatTargetSelector({
  targets,
  selectedTargetId,
  onSelectTargetId,
  kind,
}: CombatTargetSelectorProps) {
  if (targets.length === 0) return null;

  const isHeal = kind === "heal";

  return (
    <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-zinc-300 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          {isHeal ? (
            <Heart className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Crosshair className="w-3.5 h-3.5 text-rose-400" />
          )}
          {isHeal ? "Alvo da Cura (Opcional)" : "Alvo do Ataque / Dano (Opcional)"}
        </span>
        {selectedTargetId && (
          <button
            type="button"
            onClick={() => onSelectTargetId(null)}
            className="text-[10px] text-zinc-400 hover:text-white underline cursor-pointer"
          >
            Limpar Alvo
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <select
          value={selectedTargetId || ""}
          onChange={(e) => onSelectTargetId(e.target.value || null)}
          className="flex-1 bg-[#14161A] border border-[#23272F] rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 font-medium focus:outline-none focus:border-white/25 cursor-pointer"
        >
          <option value="">Nenhum Alvo (Rolagem Livre)</option>
          {targets.map((t) => (
            <option key={t.id} value={t.id}>
              {t.isSelfOption ? t.name : `${t.name} (Def: ${t.defense} | PV: ${t.currentHp}/${t.maxHp})`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
