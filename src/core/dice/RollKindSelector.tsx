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
      ? <>Aplicar PV Temporário em <strong className="text-zinc-100">{targetName}</strong> automaticamente</>
      : <>Curar PV de <strong className="text-zinc-100">{targetName}</strong> automaticamente</>
    : <>Descontar PV automaticamente de <strong className="text-zinc-100">{targetName}</strong></>;

  const colorClass = isHeal
    ? healAsTemp
      ? "bg-sky-950/30 border-sky-800/40 text-sky-300"
      : "bg-emerald-950/30 border-emerald-800/40 text-emerald-300"
    : "bg-rose-950/30 border-rose-800/40 text-rose-300";

  const accentClass = isHeal
    ? healAsTemp
      ? "accent-sky-500"
      : "accent-emerald-500"
    : "accent-rose-600";

  return (
    <label className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer border ${colorClass}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={`rounded ${accentClass}`}
      />
      <span>{text}</span>
    </label>
  );
}

interface HealTempHpToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
}

/** Opção para aplicar a cura como PV Temporário (não acumula — vale o maior). */
export function HealTempHpToggle({ checked, onChange }: HealTempHpToggleProps) {
  return (
    <label className="flex items-start gap-2 p-2.5 rounded-xl text-xs cursor-pointer bg-[#0B0C0E] border border-[#23272F] text-zinc-300 hover:border-white/15 transition-colors">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 rounded accent-sky-500"
      />
      <span>
        <strong className="text-sky-300 font-semibold">Aplicar como PV Temporário</strong>
        <span className="block text-[11px] text-zinc-400">Não acumula — vale o maior valor.</span>
      </span>
    </label>
  );
}
