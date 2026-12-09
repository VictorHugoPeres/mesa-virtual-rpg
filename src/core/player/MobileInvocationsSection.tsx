"use client";

import {
  FMCharacterData,
  getMaxActiveInvocations,
  parseInvocationActions,
} from "@/systems/feiticeiros-e-maldicoes";
import { useDice } from "@/core/dice/DiceContext";
import { useDialog } from "@/core/ui";
import { Ghost, Sparkles, Dices, Shield, Heart, CheckCircle2 } from "lucide-react";

interface MobileInvocationsSectionProps {
  sheet: FMCharacterData;
  characterName: string;
  characterId: string;
  campaignId: string;
  onUpdateSheet: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

export function MobileInvocationsSection({
  sheet,
  characterName,
  characterId,
  campaignId,
  onUpdateSheet,
}: MobileInvocationsSectionProps) {
  const { openRoller } = useDice();
  const { toast } = useDialog();

  const invocations = sheet.invocations || [];
  if (invocations.length === 0) return null;

  const activeCount = invocations.filter((inv: any) => inv.isActive).length;
  const maxActive = getMaxActiveInvocations(sheet.specialization, sheet.level);

  function handleToggleSummon(idx: number) {
    const inv: any = invocations[idx];
    if (!inv) return;

    if (inv.isActive) {
      onUpdateSheet((prev) => {
        const list = [...prev.invocations];
        list[idx] = { ...list[idx], isActive: false };
        return { ...prev, invocations: list };
      });
      toast.info(`${inv.name} dissipada.`);
      return;
    }

    const cost = inv.peCost ?? 2;
    const currentPE = sheet.energy?.current ?? 0;
    if (currentPE < cost) {
      toast.warning(`PE Insuficiente! Você tem ${currentPE} PE, mas invocar ${inv.name} requer ${cost} PE.`);
      return;
    }

    onUpdateSheet((prev) => {
      const list = [...prev.invocations];
      list[idx] = { ...list[idx], isActive: true };
      return {
        ...prev,
        energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - cost) },
        invocations: list,
      };
    });

    fetch("/api/rolls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "PHYSICAL",
        campaignId,
        characterId,
        roller: characterName,
        formula: `${cost} PE`,
        rawRoll: `Invocou ${inv.name} (-${cost} PE)`,
        modifier: 0,
        total: cost,
        label: `Invocação: ${inv.name}`,
        isCritical: false,
        isFumble: false,
        showOnTv: true,
      }),
    }).catch((err) => console.warn("Erro ao registrar invocação mobile:", err));

    toast.success(`${inv.name} entrou em campo (-${cost} PE)!`);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
          <Ghost className="w-3.5 h-3.5 text-rose-500" />
          Invocações ({invocations.length})
        </span>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950/50 border border-emerald-800/40 text-emerald-300">
          Em Campo: {activeCount} / {maxActive}
        </span>
      </div>

      <div className="space-y-2">
        {invocations.map((inv: any, idx: number) => {
          const isActive = !!inv.isActive;
          const cost = inv.peCost ?? 2;
          const actions = parseInvocationActions(inv.actionsAndTraits || "");

          return (
            <div
              key={inv.id || idx}
              className={`p-3.5 rounded-2xl bg-[#14161A] border space-y-2.5 text-xs ${
                isActive ? "border-emerald-500/40" : "border-[#23272F]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-bold text-xs text-zinc-100">{inv.name}</h4>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Em Campo
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-zinc-400 flex items-center gap-2 mt-0.5 font-mono">
                    <span>{inv.invocationType || "Shikigami"}</span>
                    <span>•</span>
                    <span>{inv.grade}</span>
                    <span>•</span>
                    <span className="text-rose-400 flex items-center gap-0.5">
                      <Heart className="w-2.5 h-2.5" /> {inv.hpCurrent}/{inv.hpMax}
                    </span>
                    <span className="text-zinc-300 flex items-center gap-0.5">
                      <Shield className="w-2.5 h-2.5" /> {inv.ca}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleSummon(idx)}
                  className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0 transition-colors ${
                    isActive
                      ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                      : "bg-rose-600 hover:bg-rose-500 text-white"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {isActive ? "Dissipar" : `Invocar (-${cost} PE)`}
                </button>
              </div>

              {actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {actions.map((act, aIdx) => (
                    <button
                      key={aIdx}
                      type="button"
                      onClick={() =>
                        openRoller({
                          label: `${inv.name}: ${act.name}`,
                          modifier: act.attackBonus ?? 0,
                          defaultDice: act.attackBonus !== undefined ? "1d20" : act.damageFormula,
                          linkedDamage: act.attackBonus !== undefined ? act.damageFormula : undefined,
                          roller: `${characterName} (${inv.name})`,
                          characterId,
                          campaignId,
                        })
                      }
                      className="px-2.5 py-1 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-200 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
