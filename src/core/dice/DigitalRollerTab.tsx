"use client";

import { useState } from "react";
import { rollDigitalDice, RollResult, extractDiceFormula, parseCritMin, RollMode } from "./diceParser";
import { RollRequest, RollKind, useDice, inferRollKind } from "./DiceContext";
import { useCombatTargets } from "./useCombatTargets";
import { CombatTargetSelector } from "./CombatTargetSelector";
import { RollKindSelector, EffectToggle, HealTempHpToggle } from "./RollKindSelector";
import { AttackOutcome, AttackOutcomeBadge, EffectFeedback, DamageRollSummary } from "./RollOutcomePanel";
import { submitRoll, effectModeForKind, CombatEffectResult } from "./submitRoll";
import { Dices, Swords } from "lucide-react";

interface DigitalRollerTabProps {
  request: RollRequest | null;
  onSuccess: () => void;
  selectedTargetId?: string | null;
  onSelectTargetId?: (id: string | null) => void;
}

function buildInitialFormula(request: RollRequest | null): string {
  const clean = extractDiceFormula(request?.defaultDice || "1d20");
  const mod = request?.modifier ?? 0;
  return mod !== 0 ? `${clean}${mod >= 0 ? `+${mod}` : mod}` : clean;
}

export function DigitalRollerTab({
  request,
  selectedTargetId: controlledTargetId,
  onSelectTargetId: onControlledTargetChange,
}: DigitalRollerTabProps) {
  const { notifyRollSaved } = useDice();
  const [kind, setKind] = useState<RollKind>(() => inferRollKind(request));
  const [formula, setFormula] = useState(() => buildInitialFormula(request));
  const [rollMode, setRollMode] = useState<RollMode>("normal");
  const [showOnTv, setShowOnTv] = useState(true);
  const [applyEffect, setApplyEffect] = useState(true);
  const [healAsTemp, setHealAsTemp] = useState(() => Boolean(request?.healAsTemp));
  const [autoDamage, setAutoDamage] = useState(true);
  const [critDamage, setCritDamage] = useState(false);
  const [result, setResult] = useState<RollResult | null>(null);
  const [outcome, setOutcome] = useState<AttackOutcome | null>(null);
  const [damageRoll, setDamageRoll] = useState<RollResult | null>(null);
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

  const critMin = parseCritMin(request?.critical);
  const linkedDamage = request?.linkedDamage ? extractDiceFormula(request.linkedDamage) : null;
  const roller = request?.roller || "Mestre";
  const baseLabel = request?.label || "Rolagem Livre";
  const isEffectKind = kind === "damage" || kind === "heal";

  function resetOutputs() {
    setResult(null);
    setOutcome(null);
    setDamageRoll(null);
    setEffect(null);
    setError(null);
  }

  function changeKind(next: RollKind) {
    setKind(next);
    resetOutputs();
    if (next !== "damage") setCritDamage(false);
  }

  async function rollDamage(dmgFormula: string, doubled: boolean, label: string) {
    const dmg = rollDigitalDice(dmgFormula, { doubleDice: doubled });
    setDamageRoll(dmg);
    const applied = await submitRoll({
      mode: "DIGITAL",
      kind: "damage",
      campaignId: request?.campaignId,
      characterId: request?.characterId,
      roller,
      label,
      formula: dmg.formula,
      rolls: dmg.rolls,
      modifier: dmg.modifier,
      total: dmg.total,
      isCritical: doubled,
      isFumble: false,
      showOnTv,
      target: selectedTarget,
      effect: selectedTarget && applyEffect ? { mode: "damage", amount: dmg.total } : null,
    });
    setEffect(applied);
  }

  async function handleRoll() {
    resetOutputs();
    setIsSaving(true);
    try {
      const res = rollDigitalDice(formula, isEffectKind ? { doubleDice: critDamage } : { mode: rollMode, critMin });
      setResult(res);

      // Jogada de ataque: natural 20 sempre acerta, natural 1 sempre erra (Livro Base p.307)
      let attack: AttackOutcome | null = null;
      if (kind === "attack" && selectedTarget) {
        const natural = res.rolls[res.keptIndex ?? 0];
        const isHit = natural === 20 || (natural !== 1 && res.total >= selectedTarget.defense);
        attack = {
          isHit,
          isCritical: isHit && natural >= critMin,
          isFumble: natural === 1,
          total: res.total,
          defense: selectedTarget.defense,
          targetName: selectedTarget.name,
        };
        setOutcome(attack);
      }

      const effectMode = effectModeForKind(kind, healAsTemp);
      const applied = await submitRoll({
        mode: "DIGITAL",
        kind,
        campaignId: request?.campaignId,
        characterId: request?.characterId,
        roller,
        label: baseLabel,
        formula: res.formula,
        rolls: res.rolls,
        modifier: res.modifier,
        total: res.total,
        isCritical: attack ? attack.isCritical : isEffectKind ? critDamage : res.isCritical,
        isFumble: res.isFumble,
        showOnTv,
        target: selectedTarget,
        isHit: attack?.isHit,
        effect: selectedTarget && applyEffect && effectMode ? { mode: effectMode, amount: res.total } : null,
      });
      setEffect(applied);

      if (attack?.isHit && linkedDamage && autoDamage) {
        await rollDamage(linkedDamage, attack.isCritical, `Dano: ${baseLabel.replace(/^Ataque:\s*/i, "")}`);
      }
      notifyRollSaved();
    } catch (err) {
      console.error("Erro ao salvar rolagem:", err);
      setError("Não foi possível registrar a rolagem. Verifique se o servidor está rodando.");
    } finally {
      setIsSaving(false);
    }
  }

  function prepareLinkedDamage() {
    if (!linkedDamage) return;
    const wasCrit = outcome ? outcome.isCritical : Boolean(result?.isCritical);
    setKind("damage");
    setFormula(linkedDamage);
    setCritDamage(wasCrit);
    resetOutputs();
  }

  return (
    <div className="space-y-3">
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
      {kind === "attack" && linkedDamage && (
        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
          <input type="checkbox" checked={autoDamage} onChange={(e) => setAutoDamage(e.target.checked)} className="rounded accent-rose-600" />
          <span>Rolar dano automaticamente ao acertar (<span className="font-mono text-zinc-100">{linkedDamage}</span>)</span>
        </label>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={formula}
          onChange={(e) => setFormula(e.target.value)}
          placeholder="Ex: 1d20+5, 2d6+3, 10"
          className="flex-1 px-3 py-2 text-sm font-mono font-bold rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100 focus:outline-none focus:border-white/25"
        />
        <button
          type="button"
          onClick={handleRoll}
          disabled={isSaving}
          className="px-5 py-2 font-bold text-sm rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <Dices className="w-4 h-4" /> Rolar
        </button>
      </div>
      {isEffectKind ? (
        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
          <input type="checkbox" checked={critDamage} onChange={(e) => setCritDamage(e.target.checked)} className="rounded accent-amber-500" />
          <span>Acerto crítico (rolar todos os dados duas vezes)</span>
        </label>
      ) : (
        <div className="flex gap-1.5">
          {([
            { id: "normal", label: "Normal" },
            { id: "advantage", label: "Vantagem" },
            { id: "disadvantage", label: "Desvantagem" },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setRollMode(m.id)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                rollMode === m.id
                  ? "bg-[#1A1D24] border-sky-500/50 text-sky-300"
                  : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={showOnTv} onChange={(e) => setShowOnTv(e.target.checked)} className="rounded accent-sky-500" />
          Mostrar no Telão
        </label>
        {kind === "attack" && critMin < 20 && <span className="text-amber-300 font-medium">Margem de crítico: {critMin}–20</span>}
      </div>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      {result && (
        <div
          className={`p-3.5 rounded-xl border text-center transition-all ${
            outcome?.isCritical || (!outcome && result.isCritical)
              ? "bg-amber-950/25 border-amber-500/60"
              : result.isFumble
                ? "bg-rose-950/25 border-rose-500/60"
                : "bg-[#0B0C0E] border-[#23272F]"
          }`}
        >
          <div className="text-3xl font-black font-mono text-zinc-100">{result.total}</div>
          <div className="text-xs text-zinc-400 font-mono">
            [{result.rolls.join(", ")}] {result.modifier !== 0 ? (result.modifier > 0 ? `+${result.modifier}` : result.modifier) : ""}
          </div>
          {outcome && <AttackOutcomeBadge outcome={outcome} />}
          {damageRoll && (
            <DamageRollSummary
              total={damageRoll.total}
              rolls={damageRoll.rolls}
              modifier={damageRoll.modifier}
              formula={linkedDamage || ""}
              doubled={Boolean(damageRoll.doubledForCritical)}
            />
          )}
          {effect && <EffectFeedback effect={effect} />}
          {kind === "attack" && linkedDamage && (outcome ? outcome.isHit && !autoDamage : true) && (
            <button
              type="button"
              onClick={prepareLinkedDamage}
              className="mt-2.5 w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5" /> Rolar Dano{selectedTarget ? " no Alvo" : ""} ({linkedDamage}{(outcome ? outcome.isCritical : result.isCritical) ? " ×2 dados" : ""})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
