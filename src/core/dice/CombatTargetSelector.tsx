"use client";

import { Crosshair, Heart } from "lucide-react";
import { CustomSelect } from "@/core/ui";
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

      <CustomSelect<string>
        value={selectedTargetId || ""}
        title={isHeal ? "Selecionar Alvo da Cura" : "Selecionar Alvo"}
        className="w-full bg-[#14161A]"
        onChange={(val) => onSelectTargetId(val || null)}
        options={[
          { value: "", label: "Nenhum Alvo", sublabel: "(Rolagem Livre)" },
          ...targets.map((t) => ({
            value: t.id,
            label: t.name,
            sublabel: t.isSelfOption ? undefined : `(Def: ${t.defense} | PV: ${t.currentHp}/${t.maxHp})`,
          })),
        ]}
      />
    </div>
  );
}
