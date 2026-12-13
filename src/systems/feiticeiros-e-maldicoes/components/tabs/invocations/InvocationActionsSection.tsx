"use client";

import { calcSummonCost } from "@/systems/feiticeiros-e-maldicoes";
import type { InvocationAction } from "@/systems/feiticeiros-e-maldicoes/invocationSchema";
import { generateId } from "@/lib/id";
import { InvocationActionRow } from "./InvocationActionRow";
import { Plus, AlertTriangle } from "lucide-react";

interface InvocationActionsSectionProps {
  invName: string;
  grade: string;
  attributes: Record<string, number>;
  actions: InvocationAction[];
  traitsCount: number;
  ownerLevel: number;
  ownerBT: number;
  characterName?: string;
  characterId?: string;
  campaignId?: string;
  onChangeActions: (next: InvocationAction[]) => void;
  onSpendPe?: (amount: number, reason: string) => boolean;
}

export function createStructuredAction(): InvocationAction {
  return {
    id: generateId("act"),
    name: "Golpe",
    actionType: "complexa",
    category: "ataque",
    resolution: "jogada",
    targeting: "unico",
    melee: true,
    attribute: "FOR",
    saveName: "Reflexos",
    damageType: "Impacto",
    peCost: 0,
    bonusLevels: 0,
    diceOverride: "",
    healAsTemp: true,
    description: "",
  };
}

export function InvocationActionsSection({
  invName,
  grade,
  attributes,
  actions,
  traitsCount,
  ownerLevel,
  ownerBT,
  characterName,
  characterId,
  campaignId,
  onChangeActions,
  onSpendPe,
}: InvocationActionsSectionProps) {
  const costInfo = calcSummonCost(grade, actions, traitsCount);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Ações Estruturadas ({actions.length}/{costInfo.baseSlots} base)
          </span>
          {costInfo.extraCost > 0 && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/50 text-amber-300 border border-amber-700/40"
              title={`Custo base do Grau (${costInfo.base} PE) + ${costInfo.extraCost} PE por ações/características extras (p.263)`}
            >
              <AlertTriangle className="w-2.5 h-2.5" />
              Invocação: {costInfo.total} PE (+{costInfo.extraCost} extra)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onChangeActions([...actions, createStructuredAction()])}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-[11px] font-semibold text-zinc-200 cursor-pointer"
        >
          <Plus className="w-3 h-3 text-rose-400" /> Ação
        </button>
      </div>

      {actions.length > 0 && (
        <div className="space-y-2">
          {actions.map((act, aIdx) => (
            <InvocationActionRow
              key={act.id || aIdx}
              invName={invName}
              grade={grade}
              attributes={attributes}
              action={act}
              ownerLevel={ownerLevel}
              ownerBT={ownerBT}
              characterName={characterName}
              characterId={characterId}
              campaignId={campaignId}
              onChange={(changes) => {
                const next = [...actions];
                next[aIdx] = { ...next[aIdx], ...changes };
                onChangeActions(next);
              }}
              onRemove={() => onChangeActions(actions.filter((_, i) => i !== aIdx))}
              onSpendPe={onSpendPe}
            />
          ))}
        </div>
      )}
    </div>
  );
}
