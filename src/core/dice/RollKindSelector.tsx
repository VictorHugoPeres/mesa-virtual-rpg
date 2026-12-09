"use client";

import type { RollKind } from "./DiceContext";

const KINDS: { id: RollKind; label: string }[] = [
  { id: "check", label: "Teste" },
  { id: "attack", label: "Ataque" },
  { id: "damage", label: "Dano" },
  { id: "heal", label: "Cura" },
];

interface RollKindSelectorProps {
  value: RollKind;
  onChange: (kind: RollKind) => void;
}

/** Seletor do tipo de rolagem: define se compara com a Defesa ou desconta/cura PV do alvo. */
export function RollKindSelector({ value, onChange }: RollKindSelectorProps) {
  return (
    <div className="flex gap-1 p-1 rounded-xl bg-[#0B0C0E] border border-[#23272F]">
      {KINDS.map((k) => (
        <button
          key={k.id}
          type="button"
          onClick={() => onChange(k.id)}
          className={`flex-1 py-1.5 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
            value === k.id
              ? "bg-[#1A1D24] text-white border border-rose-500/40 shadow-xs"
              : "text-zinc-400 hover:text-zinc-200 border border-transparent"
          }`}
        >
          {k.label}
        </button>
      ))}
    </div>
  );
}

interface EffectToggleProps {
  kind: RollKind;
  targetName: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  healAsTemp?: boolean;
}

/** Checkbox "Aplicar automaticamente" para dano/cura no alvo selecionado. */
export function EffectToggle({ kind, targetName, checked, onChange, healAsTemp }: EffectToggleProps) {
  if (kind !== "damage" && kind !== "heal") return null;
  const isHeal = kind === "heal";
  const text = isHeal
    ? healAsTemp
      ? <>Conceder PV temporários a <strong className="text-zinc-100">{targetName}</strong></>
      : <>Curar PV de <strong className="text-zinc-100">{targetName}</strong> automaticamente</>
    : <>Descontar PV automaticamente de <strong className="text-zinc-100">{targetName}</strong></>;

  return (
    <label
      className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer border ${
        isHeal
          ? "bg-emerald-950/30 border-emerald-800/40 text-emerald-300"
          : "bg-rose-950/30 border-rose-800/40 text-rose-300"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={`rounded ${isHeal ? "accent-emerald-500" : "accent-rose-600"}`}
      />
      <span>{text}</span>
    </label>
  );
}
