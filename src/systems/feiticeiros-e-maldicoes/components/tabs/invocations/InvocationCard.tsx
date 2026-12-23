"use client";

import {
  INVOCATION_TYPES,
  INVOCATION_GRADES,
  InvocationType,
  parseInvocationActions,
  getProficiencyBonus,
} from "@/systems/feiticeiros-e-maldicoes";
import type { InvocationAction, InvocationTrait } from "@/systems/feiticeiros-e-maldicoes/invocationSchema";
import { useDice } from "@/core/dice/DiceContext";
import { CustomSelect } from "@/core/ui";
import { AvatarPicker } from "@/components/AvatarPicker";
import { InvocationStatsGrid } from "./InvocationStatsGrid";
import { InvocationActionsSection } from "./InvocationActionsSection";
import { Trash2, Zap, Sparkles, Dices, Swords, CheckCircle2 } from "lucide-react";

export interface InvocationItem {
  id: string;
  name: string;
  avatarUrl?: string;
  invocationType?: InvocationType;
  grade: string;
  peCost?: number;
  isActive?: boolean;
  status?: "DISMISSED" | "ACTIVE" | "EXORCISED";
  freeReturn?: boolean;
  returnsAtHalf?: boolean;
  isStoredCurse?: boolean;
  actions?: InvocationAction[];
  traits?: InvocationTrait[];
  hpCurrent: number;
  hpMax: number;
  ca: number;
  movement: number;
  attributes: Record<string, number>;
  actionsAndTraits: string;
}

interface InvocationCardProps {
  inv: InvocationItem;
  idx: number;
  ownerLevel?: number;
  characterName?: string;
  characterId?: string;
  campaignId?: string;
  onUpdate: (idx: number, updater: (prev: InvocationItem) => InvocationItem) => void;
  onRemove: (idx: number) => void;
  onToggleSummon: (idx: number) => void;
  onRestoreExorcised?: (idx: number) => void;
  onSendToCombat?: (inv: InvocationItem) => void;
  onSpendPe?: (amount: number, reason: string) => boolean;
}

export function InvocationCard({
  inv,
  idx,
  ownerLevel = 1,
  characterName,
  characterId,
  campaignId,
  onUpdate,
  onRemove,
  onToggleSummon,
  onRestoreExorcised,
  onSendToCombat,
  onSpendPe,
}: InvocationCardProps) {
  const { openRoller } = useDice();
  const ownerBT = getProficiencyBonus(ownerLevel);
  const parsedActions = parseInvocationActions(inv.actionsAndTraits);
  const peCost = inv.peCost ?? 2;
  const isExorcised = inv.status === "EXORCISED";
  const isActive = !isExorcised && (!!inv.isActive || inv.status === "ACTIVE");

  return (
    <div
      className={`p-4 rounded-xl bg-[#14161A] border space-y-3.5 transition-all ${
        isActive ? "border-emerald-500/40 shadow-sm shadow-emerald-950/20" : "border-[#23272F]"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        {campaignId && (
          <AvatarPicker
            campaignId={campaignId}
            value={inv.avatarUrl}
            onChange={(url) => onUpdate(idx, (prev) => ({ ...prev, avatarUrl: url || undefined }))}
            title={inv.name || "Invocação"}
            variant="threat"
            size="sm"
          />
        )}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={inv.name}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate(idx, (prev) => ({ ...prev, name: val }));
              }}
              className="flex-1 min-w-[140px] text-sm font-bold bg-transparent border-b border-transparent focus:border-zinc-500 text-zinc-100 focus:outline-none"
            />
            {isActive && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Em Campo
              </span>
            )}
            {isExorcised && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                Exorcizada
              </span>
            )}
            {!isExorcised && inv.returnsAtHalf && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                1/2 PV até descanso
              </span>
            )}
            {!isExorcised && inv.freeReturn && !isActive && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                Retorno 0 PE
              </span>
            )}
            {inv.isStoredCurse && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                Estoque
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <CustomSelect
              value={inv.invocationType || "Shikigami"}
              onChange={(val) => onUpdate(idx, (prev) => ({ ...prev, invocationType: val as InvocationType }))}
              options={INVOCATION_TYPES.map((t) => ({ value: t, label: t }))}
              className="py-0.5 px-2 text-[11px] min-w-[100px]"
            />

            <CustomSelect
              value={INVOCATION_GRADES.includes(inv.grade as any) ? inv.grade : "4° Grau"}
              onChange={(val) => onUpdate(idx, (prev) => ({ ...prev, grade: val }))}
              options={INVOCATION_GRADES.map((g) => ({ value: g, label: g }))}
              className="py-0.5 px-2 text-[11px] min-w-[90px]"
            />

            <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-sky-400 font-mono">
              <Zap className="w-3 h-3" />
              <input
                type="number"
                min={0}
                value={peCost}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  onUpdate(idx, (prev) => ({ ...prev, peCost: val }));
                }}
                className="w-7 text-center bg-transparent font-bold focus:outline-none"
              />
              <span className="text-[10px]">PE</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(idx)}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
          title="Remover invocação"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Botões de Controle em Campo & Combate */}
      <div className="flex flex-wrap items-center gap-2">
        {isExorcised ? (
          onRestoreExorcised && (
            <button
              type="button"
              onClick={() => onRestoreExorcised(idx)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#0B0C0E] hover:bg-[#1A1D24] border border-rose-500/40 text-rose-300 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Restaurar Invocação (Mestre)
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => onToggleSummon(idx)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
              isActive
                ? "bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300"
                : "bg-rose-600 hover:bg-rose-500 text-white shadow-sm"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isActive ? "Dissipar Invocação" : `Invocar (${inv.freeReturn ? "0 PE" : `-${peCost} PE`})`}
          </button>
        )}

        {campaignId && onSendToCombat && (
          <button
            type="button"
            onClick={() => onSendToCombat(inv)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-zinc-200 transition-all cursor-pointer"
            title="Adicionar invocação como combatente no Rastreador de Combate ativo"
          >
            <Swords className="w-3.5 h-3.5 text-zinc-400" /> + Combate
          </button>
        )}
      </div>

      {/* Status & Atributos */}
      <InvocationStatsGrid inv={inv} idx={idx} onUpdate={onUpdate} />

      {/* Ações Estruturadas (Tabela de Dano v2.5, p.263–272) */}
      <InvocationActionsSection
        invName={inv.name}
        grade={inv.grade}
        attributes={inv.attributes}
        actions={inv.actions || []}
        traitsCount={(inv.traits || []).length}
        ownerLevel={ownerLevel}
        ownerBT={ownerBT}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
        onChangeActions={(nextActions) =>
          onUpdate(idx, (prev) => ({ ...prev, actions: nextActions }))
        }
        onSpendPe={onSpendPe}
      />

      {/* Ações Clicáveis (presets / actionsAndTraits) */}
      {parsedActions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {parsedActions.map((act, aIdx) => (
            <button
              key={aIdx}
              type="button"
              onClick={() =>
                openRoller({
                  label: `${inv.name}: ${act.name}`,
                  modifier: act.attackBonus ?? 0,
                  defaultDice: act.attackBonus !== undefined ? "1d20" : act.damageFormula,
                  linkedDamage: act.attackBonus !== undefined ? act.damageFormula : undefined,
                  roller: characterName ? `${characterName} (${inv.name})` : inv.name,
                  characterId,
                  campaignId,
                })
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-[11px] font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <Dices className="w-3 h-3 text-sky-400" />
              <span>{act.name}</span>
              <span className="text-[10px] font-mono text-zinc-400">
                {act.attackBonus !== undefined ? `${act.attackBonus >= 0 ? `+${act.attackBonus}` : act.attackBonus} | ` : ""}
                {act.damageFormula}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Textarea de Ações & Características */}
      <div>
        <textarea
          rows={3}
          placeholder="Ataques, habilidades passivas, regras de controle..."
          value={inv.actionsAndTraits}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate(idx, (prev) => ({ ...prev, actionsAndTraits: val }));
          }}
          className="w-full text-xs p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-300 resize-y focus:outline-none focus:border-zinc-500"
        />
      </div>
    </div>
  );
}
