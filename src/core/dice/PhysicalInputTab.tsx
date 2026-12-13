"use client";

import { useState } from "react";
import { calculatePhysicalRoll, extractDiceFormula, parseCritMin, parseFormula } from "./diceParser";
import { RollRequest, RollKind, useDice, inferRollKind } from "./DiceContext";
import { useCombatTargets } from "./useCombatTargets";
import { CombatTargetSelector } from "./CombatTargetSelector";
import { RollKindSelector, EffectToggle, HealTempHpToggle } from "./RollKindSelector";
import { AttackOutcome, AttackOutcomeBadge, EffectFeedback } from "./RollOutcomePanel";
import { submitRoll, effectModeForKind, CombatEffectResult } from "./submitRoll";
import { Dice5, Swords } from "lucide-react";

interface PhysicalInputTabProps {
  request: RollRequest | null;
  onSuccess: () => void;
  selectedTargetId?: string | null;
  onSelectTargetId?: (id: string | null) => void;
}

/** Dados a rolar na mesa e bônus fixo a somar (ex: "1d8+3" → dados "1d8", +3). */
function splitFormula(raw: string | undefined, extra: number) {
  const clean = extractDiceFormula(raw || "");
  const parsed = parseFormula(clean);
  const dice = parsed?.dice.map((d) => `${d.count}d${d.sides}`).join("+") || "";
  return { dice, flat: (parsed?.flat ?? 0) + extra };
}

export function PhysicalInputTab({
  request,
  selectedTargetId: controlledTargetId,
  onSelectTargetId: onControlledTargetChange,
}: PhysicalInputTabProps) {
  const { notifyRollSaved } = useDice();
  const [kind, setKind] = useState<RollKind>(() => inferRollKind(request));
  const [effectFormula, setEffectFormula] = useState<string>(() => request?.defaultDice || "");
  const [physicalValue, setPhysicalValue] = useState("");
  const [showOnTv, setShowOnTv] = useState(true);
  const [applyEffect, setApplyEffect] = useState(true);
  const [healAsTemp, setHealAsTemp] = useState(() => Boolean(request?.healAsTemp));
  const [critDamage, setCritDamage] = useState(false);
  const [submitted, setSubmitted] = useState<ReturnType<typeof calculatePhysicalRoll> | null>(null);
  const [outcome, setOutcome] = useState<AttackOutcome | null>(null);
  const [effect, setEffect] = useState<CombatEffectResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { targets, selectedTargetId, setSelectedTargetId, selectedTarget } = useCombatTargets(
    request?.campaignId,
    request?.roller,
    {
      includeSelf: kind === "heal",
      selfCharacterId: request?.characterId,
      selfName: request?.roller,
      selectedTargetId: controlledTargetId,
      onSelectTargetId: onControlledTargetChange,
    }
  );

  const isEffectKind = kind === "damage" || kind === "heal";
  const critMin = parseCritMin(request?.critical);
  const linkedDamage = request?.linkedDamage ? extractDiceFormula(request.linkedDamage) : null;
  const isOriginalFormula = effectFormula === request?.defaultDice;
  const effectParts = splitFormula(effectFormula, isOriginalFormula ? request?.modifier ?? 0 : 0);
  const mod = isEffectKind ? effectParts.flat : request?.modifier ?? 0;
  const numVal = parseInt(physicalValue, 10);

  function resetOutputs() {
    setSubmitted(null);
    setOutcome(null);
    setEffect(null);
    setError(null);
  }

  function changeKind(next: RollKind) {
    setKind(next);
    if (next === "damage" && linkedDamage && effectFormula === (request?.defaultDice || "")) {
      setEffectFormula(linkedDamage);
    }
    resetOutputs();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isNaN(numVal)) return;
    resetOutputs();
    setIsSaving(true);

    const calc = calculatePhysicalRoll(numVal, mod, !isEffectKind, critMin);
    setSubmitted(calc);

    let attack: AttackOutcome | null = null;
    if (kind === "attack" && selectedTarget) {
      const isHit = numVal === 20 || (numVal !== 1 && calc.total >= selectedTarget.defense);
      attack = {
        isHit,
        isCritical: isHit && numVal >= critMin,
        isFumble: numVal === 1,
        total: calc.total,
        defense: selectedTarget.defense,
        targetName: selectedTarget.name,
      };
      setOutcome(attack);
    }

    const dicePart = isEffectKind ? effectParts.dice || "Dados" : "1d20";
    const formulaStr = `${dicePart}${isEffectKind && critDamage ? " ×2 (Crítico)" : ""}${mod !== 0 ? (mod >= 0 ? `+${mod}` : mod) : ""}`;
    const effectMode = effectModeForKind(kind, healAsTemp);

    try {
      const applied = await submitRoll({
        mode: "PHYSICAL_INPUT",
        kind,
        campaignId: request?.campaignId,
        characterId: request?.characterId,
        roller: request?.roller || "Mestre",
        label: isEffectKind && !isOriginalFormula
          ? `Dano: ${(request?.label || "").replace(/^Ataque:\s*/i, "")}`
          : request?.label || "Dado Físico",
        formula: formulaStr,
        rolls: [numVal],
        modifier: mod,
        total: calc.total,
        isCritical: attack ? attack.isCritical : isEffectKind ? critDamage : calc.isCritical,
        isFumble: calc.isFumble,
        showOnTv,
        target: selectedTarget,
        isHit: attack?.isHit,
        effect: selectedTarget && applyEffect && effectMode ? { mode: effectMode, amount: calc.total } : null,
      });
      setEffect(applied);
      notifyRollSaved();
    } catch (err) {
      console.error("Erro ao registrar entrada física:", err);
      setError("Não foi possível registrar a rolagem. Verifique se o servidor está rodando.");
    } finally {
      setIsSaving(false);
    }
  }

  function prepareLinkedDamage() {
    if (!linkedDamage) return;
    const wasCrit = outcome ? outcome.isCritical : Boolean(submitted?.isCritical);
    setKind("damage");
    setEffectFormula(linkedDamage);
    setCritDamage(wasCrit);
    setPhysicalValue("");
    resetOutputs();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <RollKindSelector value={kind} onChange={changeKind} />

      {targets.length > 0 && (
        <CombatTargetSelector targets={targets} selectedTargetId={selectedTargetId} onSelectTargetId={setSelectedTargetId} kind={kind} />
      )}

      {selectedTarget && (
        <EffectToggle kind={kind} targetName={selectedTarget.name} checked={applyEffect} onChange={setApplyEffect} healAsTemp={healAsTemp} />
      )}

      {kind === "heal" && (
        <HealTempHpToggle checked={healAsTemp} onChange={setHealAsTemp} />
      )}

      {isEffectKind && (
        <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-xs text-zinc-300 space-y-1.5">
          <p>
            Role <strong className="font-mono text-white">{effectParts.dice || "os dados"}</strong>
            {critDamage && <strong className="text-amber-300"> duas vezes (crítico)</strong>} na mesa e digite a <strong>soma das faces</strong>.
          </p>
          <label className="flex items-center gap-2 cursor-pointer text-zinc-400">
            <input type="checkbox" checked={critDamage} onChange={(e) => setCritDamage(e.target.checked)} className="rounded accent-amber-500" />
            <span>Acerto crítico (dados dobrados)</span>
          </label>
        </div>
      )}

      <div>
        <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 mb-1">
          {isEffectKind ? "Soma dos Dados Rolados na Mesa" : "Valor Rolado no d20 (Face do Dado)"}
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={isEffectKind ? 999 : 20}
            required
            autoFocus
            value={physicalValue}
            onChange={(e) => setPhysicalValue(e.target.value)}
            placeholder="Ex: 14"
            className="flex-1 px-3 py-2 text-base font-bold text-center rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100 focus:outline-none focus:border-white/25"
          />
          <button
            type="submit"
            disabled={isSaving || isNaN(numVal)}
            className="px-5 py-2 font-bold text-xs rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-40"
          >
            <Dice5 className="w-4 h-4" /> Confirmar
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs pt-2 border-t border-[#23272F] text-zinc-400">
        <span>
          Bônus somado: <strong className="text-zinc-200">{mod >= 0 ? `+${mod}` : mod}</strong>
          {kind === "attack" && critMin < 20 ? ` · Crítico ${critMin}–20` : ""}
        </span>
        <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
          <input type="checkbox" checked={showOnTv} onChange={(e) => setShowOnTv(e.target.checked)} className="rounded accent-sky-500" />
          Mostrar no Telão
        </label>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {submitted && (
        <div
          className={`p-3.5 rounded-xl border text-center transition-all ${
            outcome?.isCritical || (!outcome && submitted.isCritical)
              ? "bg-amber-950/25 border-amber-500/60"
              : submitted.isFumble
                ? "bg-rose-950/25 border-rose-500/60"
                : "bg-[#0B0C0E] border-[#23272F]"
          }`}
        >
          <div className="text-3xl font-black font-mono text-zinc-100">{submitted.total}</div>
          <div className="text-xs text-zinc-400 font-mono">
            Dado: {submitted.physicalValue} {mod !== 0 ? (mod > 0 ? `+ ${mod}` : `- ${Math.abs(mod)}`) : ""}
          </div>

          {outcome && <AttackOutcomeBadge outcome={outcome} />}
          {effect && <EffectFeedback effect={effect} />}

          {kind === "attack" && linkedDamage && (outcome ? outcome.isHit : true) && (
            <button
              type="button"
              onClick={prepareLinkedDamage}
              className="mt-2.5 w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5" /> Informar Dano{selectedTarget ? " no Alvo" : ""} ({linkedDamage})
            </button>
          )}
        </div>
      )}
    </form>
  );
}
