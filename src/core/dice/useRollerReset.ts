import { useState } from "react";
import { RollKind, RollRequest, inferRollKind } from "./DiceContext";
import { AttackOutcome } from "./RollOutcomePanel";
import { CombatEffectResult } from "./submitRoll";

/**
 * Estado e reset compartilhados entre DigitalRollerTab e PhysicalInputTab.
 */
export function useRollerOutcomeState(request: RollRequest | null) {
  const [kind, setKind] = useState<RollKind>(() => inferRollKind(request));
  const [outcome, setOutcome] = useState<AttackOutcome | null>(null);
  const [effect, setEffect] = useState<CombatEffectResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resetOutcome() {
    setOutcome(null);
    setEffect(null);
    setError(null);
  }

  return {
    kind,
    setKind,
    outcome,
    setOutcome,
    effect,
    setEffect,
    error,
    setError,
    resetOutcome,
  };
}
