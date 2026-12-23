import { postBroadcastEvent } from "@/core/sync/broadcast";
import { SyncEvent, DiceRollEventData } from "@/core/sync/syncTypes";
import type { RollKind } from "./DiceContext";

export type CombatEffectMode = "damage" | "heal" | "tempHp";

export interface CombatEffectResult {
  targetName: string;
  mode: CombatEffectMode;
  amount: number;
  absorbedByTemp: number;
  newHp: number;
  maxHp: number;
  invocationStatus?: "dissipada" | "exorcizada";
  rollId?: string;
}

export interface SubmitRollInput {
  mode: "DIGITAL" | "PHYSICAL_INPUT";
  kind?: RollKind;
  campaignId?: string;
  characterId?: string;
  roller: string;
  label: string;
  formula: string;
  rolls: number[];
  modifier: number;
  total: number;
  isCritical: boolean;
  isFumble: boolean;
  showOnTv: boolean;
  target?: { id: string; name: string; defense: number } | null;
  isHit?: boolean;
  /** Efeito automático no alvo (dano/cura/PV temp) */
  effect?: { mode: CombatEffectMode; amount: number } | null;
}

/** Converte o tipo de rolagem no efeito a aplicar no alvo. */
export function effectModeForKind(kind: RollKind, healAsTemp?: boolean): CombatEffectMode | null {
  if (kind === "damage") return "damage";
  if (kind === "heal") return healAsTemp ? "tempHp" : "heal";
  return null;
}

/**
 * Registra a rolagem no histórico, aplica o efeito automático no alvo (servidor)
 * e notifica o Telão. Devolve o efeito realmente aplicado.
 */
export async function submitRoll(input: SubmitRollInput): Promise<CombatEffectResult | null> {
  const target = input.target ?? null;
  const effect = target && input.effect && input.effect.amount > 0 ? input.effect : null;

  // Sem efeito no alvo: avisa as abas locais imediatamente (BroadcastChannel).
  // Com efeito, o servidor emite o evento já com o dano real (após PV temporários).
  if (input.showOnTv && input.campaignId && !effect) {
    const syncEvent: SyncEvent<DiceRollEventData> = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      type: "DICE_ROLL",
      campaignId: input.campaignId,
      payload: {
        roller: input.roller,
        formula: input.formula,
        rawRoll: JSON.stringify(input.rolls),
        modifier: input.modifier,
        total: input.total,
        label: input.label,
        isCritical: input.isCritical,
        isFumble: input.isFumble,
        mode: input.mode,
        kind: input.kind,
        targetName: target?.name,
        targetDefense: target?.defense,
        isHit: input.isHit,
      },
      timestamp: Date.now(),
    };
    postBroadcastEvent(input.campaignId, syncEvent);
  }

  const res = await fetch("/api/rolls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: input.mode,
      kind: input.kind,
      campaignId: input.campaignId,
      characterId: input.characterId,
      roller: input.roller,
      label: input.label,
      formula: input.formula,
      rawRoll: JSON.stringify(input.rolls),
      modifier: input.modifier,
      total: input.total,
      isCritical: input.isCritical,
      isFumble: input.isFumble,
      showOnTv: input.showOnTv,
      targetName: target?.name,
      targetDefense: target?.defense,
      isHit: input.isHit,
      applyDamageToTarget:
        effect && effect.mode === "damage"
          ? { targetId: target!.id, damage: effect.amount }
          : undefined,
      combatEffect: effect
        ? { targetId: target!.id, targetName: target!.name, amount: effect.amount, mode: effect.mode }
        : undefined,
    }),
  });

  if (!res.ok) throw new Error(`Falha ao registrar rolagem (${res.status})`);
  const data = await res.json();
  return (data.effect as CombatEffectResult | null) ?? null;
}

/** Texto curto descrevendo o efeito aplicado. */
export function describeEffect(effect: CombatEffectResult): string {
  if (effect.mode === "heal") return `💚 ${effect.targetName} recuperou ${effect.amount} PV (${effect.newHp}/${effect.maxHp}).`;
  if (effect.mode === "tempHp") return `🛡️ ${effect.targetName} recebeu PV temporários (+${effect.amount}).`;
  const temp = effect.absorbedByTemp > 0 ? ` (${effect.absorbedByTemp} absorvido pelos PV temporários)` : "";
  let text = `💥 ${effect.amount + effect.absorbedByTemp} de dano em ${effect.targetName}${temp} — PV ${effect.newHp}/${effect.maxHp}.`;
  if (effect.invocationStatus === "dissipada") text += " A invocação foi dissipada!";
  if (effect.invocationStatus === "exorcizada") text += " A invocação foi EXORCIZADA!";
  return text;
}
