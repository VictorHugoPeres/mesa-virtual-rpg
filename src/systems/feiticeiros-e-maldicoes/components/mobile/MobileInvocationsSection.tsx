"use client";

import {
  FMCharacterData,
  getMaxActiveInvocations,
  getProficiencyBonus,
  parseInvocationActions,
  calcActionDice,
  calcInvocationTestBonus,
  calcInvocationDC,
} from "@/systems/feiticeiros-e-maldicoes";
import type { InvocationAction } from "@/systems/feiticeiros-e-maldicoes/invocationSchema";
import { useDice } from "@/core/dice/DiceContext";
import { useDialog } from "@/core/ui";
import {
  addInvocationToCombat,
  removeInvocationFromCombat,
  logInvocationRoll,
} from "@/systems/feiticeiros-e-maldicoes/components/tabs/invocations/invocationCombatClient";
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
  const { toast, confirm } = useDialog();

  const invocations = sheet.invocations || [];
  if (invocations.length === 0) return null;

  const activeCount = invocations.filter((inv) => inv.isActive || inv.status === "ACTIVE").length;
  const maxActive = getMaxActiveInvocations(sheet.specialization, sheet.level);
  const ownerBT = getProficiencyBonus(sheet.level);

  function rollStructuredAction(inv: FMCharacterData["invocations"][number], act: InvocationAction) {
    const useCost = (act.peCost || 0) + (act.category === "cura" && !act.healAsTemp ? 2 : 0);
    if (useCost > 0) {
      const currentPE = sheet.energy?.current ?? 0;
      if (currentPE < useCost) {
        toast.warning(`PE insuficiente para ${inv.name}: ${act.name} (requer ${useCost} PE).`);
        return;
      }
      onUpdateSheet((prev) => ({ ...prev, energy: { ...prev.energy, current: Math.max(0, prev.energy.current - useCost) } }));
    }
    const dice = calcActionDice(inv.grade, act, inv.attributes);
    const attrVal = inv.attributes[act.attribute] ?? 10;
    const atk = calcInvocationTestBonus(attrVal, sheet.level, ownerBT, true);
    const dc = calcInvocationDC(sheet.level, attrVal);
    const base = { roller: `${characterName} (${inv.name})`, characterId, campaignId };
    if (act.category === "ataque" && act.resolution === "jogada" && act.targeting === "unico") {
      openRoller({ ...base, label: `${inv.name}: ${act.name} (Ataque)`, modifier: atk, defaultDice: "1d20", linkedDamage: dice ?? undefined, kind: "attack", critical: "20" });
    } else if (act.category === "ataque" && dice) {
      openRoller({ ...base, label: `${inv.name}: ${act.name} — Dano (${act.resolution === "tr" ? `TR ${act.saveName} CD ${dc}` : `+${atk}`})`, modifier: 0, defaultDice: dice, kind: "damage" });
    } else if (act.category === "cura" && dice) {
      openRoller({ ...base, label: `${inv.name}: ${act.name} (Cura)`, modifier: 0, defaultDice: dice, kind: "heal", healAsTemp: act.healAsTemp });
    } else {
      openRoller({ ...base, label: `${inv.name}: ${act.name}`, modifier: atk, defaultDice: dice || "1d20", kind: dice ? "damage" : "check" });
    }
  }

  async function handleToggleSummon(idx: number) {
    const inv = invocations[idx];
    if (!inv) return;

    if (inv.status === "EXORCISED") {
      toast.error(`${inv.name} foi exorcizada e precisa ser restaurada pelo Mestre.`);
      return;
    }

    if (inv.isActive || inv.status === "ACTIVE") {
      onUpdateSheet((prev) => {
        const list = [...prev.invocations];
        list[idx] = { ...list[idx], isActive: false, status: "DISMISSED", freeReturn: true };
        return { ...prev, invocations: list };
      });
      await removeInvocationFromCombat(campaignId, characterId, inv.id);
      toast.info(`${inv.name} dissipada voluntariamente (retorno 0 PE).`);
      return;
    }

    if (activeCount >= maxActive) {
      const ok = await confirm({
        title: "Limite de invocações em campo",
        message: `Você já tem ${activeCount}/${maxActive} em campo. Invocar mesmo assim?`,
        confirmText: "Invocar",
        variant: "warning",
      });
      if (!ok) return;
    }

    const cost = inv.freeReturn ? 0 : (inv.peCost ?? 2);
    const currentPE = sheet.energy?.current ?? 0;
    if (currentPE < cost) {
      toast.warning(`PE Insuficiente! Você tem ${currentPE} PE, mas ${inv.name} requer ${cost} PE.`);
      return;
    }

    const nextHp = inv.freeReturn
      ? Math.max(1, inv.hpCurrent)
      : inv.returnsAtHalf
        ? Math.ceil(inv.hpMax / 2)
        : inv.hpMax;

    onUpdateSheet((prev) => {
      const list = [...prev.invocations];
      list[idx] = { ...list[idx], isActive: true, status: "ACTIVE", hpCurrent: nextHp, freeReturn: false };
      return {
        ...prev,
        energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - cost) },
        invocations: list,
      };
    });

    const label = cost > 0 ? `Invocação: ${inv.name} (-${cost} PE)` : `Invocação: ${inv.name} (retorno grátis)`;
    logInvocationRoll(campaignId, characterId, characterName, label, cost);
    await addInvocationToCombat(campaignId, characterId, characterName, inv, nextHp);
    toast.success(`${inv.name} entrou em campo${cost > 0 ? ` (-${cost} PE)` : " (0 PE)"}!`);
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
        {invocations.map((inv, idx) => {
          const isExorcised = inv.status === "EXORCISED";
          const isActive = !isExorcised && (!!inv.isActive || inv.status === "ACTIVE");
          const cost = inv.freeReturn ? 0 : (inv.peCost ?? 2);
          const actions = parseInvocationActions(inv.actionsAndTraits || "");

          return (
            <div
              key={inv.id || idx}
              className={`p-3.5 rounded-2xl bg-[#14161A] border space-y-2.5 text-xs ${
                isExorcised ? "border-rose-500/30 opacity-75" : isActive ? "border-emerald-500/40" : "border-[#23272F]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  {inv.avatarUrl && (
                    <img
                      src={inv.avatarUrl}
                      alt={inv.name}
                      className="w-9 h-9 rounded-full object-cover border border-[#23272F] bg-[#0B0C0E] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-bold text-xs text-zinc-100">{inv.name}</h4>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Em Campo
                        </span>
                      )}
                      {isExorcised && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                          Exorcizada
                        </span>
                      )}
                      {!isExorcised && inv.returnsAtHalf && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          1/2 PV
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
                </div>

                <button
                  type="button"
                  disabled={isExorcised}
                  onClick={() => handleToggleSummon(idx)}
                  className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 shrink-0 transition-colors ${
                    isExorcised
                      ? "bg-zinc-900 border border-[#23272F] text-zinc-500 cursor-not-allowed"
                      : isActive
                        ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-pointer"
                        : "bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {isExorcised ? "Exorcizada" : isActive ? "Dissipar" : `Invocar (${cost === 0 ? "0 PE" : `-${cost} PE`})`}
                </button>
              </div>

              {(inv.actions?.length || 0) > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {inv.actions!.map((act, aIdx) => (
                    <button
                      key={act.id || aIdx}
                      type="button"
                      onClick={() => rollStructuredAction(inv, act)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0C0E] border border-rose-500/30 text-[10px] font-semibold text-zinc-100 cursor-pointer"
                    >
                      <Dices className="w-3 h-3 text-rose-400" />
                      <span>{act.name}</span>
                    </button>
                  ))}
                </div>
              )}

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
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-[10px] font-semibold text-zinc-200 cursor-pointer"
                    >
                      <Dices className="w-3 h-3 text-sky-400" />
                      <span>{act.name}</span>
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
