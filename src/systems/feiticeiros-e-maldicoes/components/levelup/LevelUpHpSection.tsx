"use client";

import { Dices, Heart, RefreshCw } from "lucide-react";
import type { LevelUpPlan } from "@/systems/feiticeiros-e-maldicoes";

interface LevelUpHpSectionProps {
  plan: LevelUpPlan;
  conModAfter: number;
  hpMode: "fixed" | "rolled";
  onChangeHpMode: (mode: "fixed" | "rolled") => void;
  rolledHpValue: number | undefined;
  onChangeRolledHp: (val: number | undefined) => void;
}

export function LevelUpHpSection({
  plan,
  conModAfter,
  hpMode,
  onChangeHpMode,
  rolledHpValue,
  onChangeRolledHp,
}: LevelUpHpSectionProps) {
  const dieSides = parseInt(plan.hpDie.replace(/\D/g, ""), 10) || 10;
  const dieAvg = Math.floor(dieSides / 2) + 1;
  const belowAverage = hpMode === "rolled" && typeof rolledHpValue === "number" && rolledHpValue < dieAvg;

  const baseGain =
    hpMode === "rolled" && typeof rolledHpValue === "number"
      ? Math.max(1, rolledHpValue)
      : plan.hpFixedGain;

  const kamoExtra = plan.hpKamoBonus ? 1 : 0;
  const lvl10Extra = plan.hpLevel10ConBonus ? Math.max(0, conModAfter) : 0;
  const conDiff = conModAfter - plan.hpConBonusPerLevel;
  const retroactive = conDiff * plan.currentLevel;
  const totalPreview = Math.max(1, baseGain + conModAfter + kamoExtra + lvl10Extra + retroactive);

  const rollDigital = () => {
    const rolled = Math.floor(Math.random() * dieSides) + 1;
    onChangeRolledHp(rolled);
  };

  return (
    <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            Pontos de Vida (PV)
          </h4>
        </div>
        <span className="text-xs font-mono font-bold text-rose-400">
          +{totalPreview} PV
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChangeHpMode("fixed")}
          className={`p-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            hpMode === "fixed"
              ? "bg-rose-500/10 border-rose-500 text-zinc-100"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:bg-[#1A1D24]"
          }`}
        >
          Valor Fixo (+{plan.hpFixedGain})
        </button>
        <button
          type="button"
          onClick={() => {
            onChangeHpMode("rolled");
            if (rolledHpValue === undefined) rollDigital();
          }}
          className={`p-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            hpMode === "rolled"
              ? "bg-rose-500/10 border-rose-500 text-zinc-100"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:bg-[#1A1D24]"
          }`}
        >
          Rolar Dado (1{plan.hpDie})
        </button>
      </div>

      {hpMode === "rolled" && (
        <div className="p-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="text-[11px] text-zinc-400 flex-1">
              Resultado do dado (1 a {dieSides}) — média {dieAvg}:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={dieSides}
                value={rolledHpValue ?? ""}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  onChangeRolledHp(Number.isNaN(n) ? undefined : Math.max(1, Math.min(dieSides, n)));
                }}
                className="w-20 h-9 px-2.5 rounded-lg bg-[#14161A] border border-[#23272F] text-center text-sm font-mono font-bold text-zinc-100 focus:outline-none focus:border-rose-500"
              />
              <button
                type="button"
                onClick={rollDigital}
                className="h-9 px-3 rounded-lg bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Dices className="w-3.5 h-3.5 text-zinc-400" />
                Rolar 1{plan.hpDie}
              </button>
            </div>
          </div>

          {belowAverage && plan.hpKamoBonus && (
            <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300">
              <span>Clã Kamo: resultado abaixo da média ({dieAvg}). Pode rerrolar!</span>
              <button
                type="button"
                onClick={rollDigital}
                className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Rerrolar
              </button>
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-zinc-400 font-mono">
        Cálculo: {baseGain} ({hpMode === "fixed" ? "fixo" : `1${plan.hpDie}`})
        {" "}{conModAfter >= 0 ? `+ ${conModAfter}` : `- ${Math.abs(conModAfter)}`} CON
        {kamoExtra > 0 ? " + 1 (Clã Kamo)" : ""}
        {lvl10Extra > 0 ? ` + ${lvl10Extra} (Nv 10)` : ""}
        {retroactive !== 0 ? ` ${retroactive > 0 ? "+" : "-"} ${Math.abs(retroactive)} (CON retroativo)` : ""}
      </p>
    </div>
  );
}
