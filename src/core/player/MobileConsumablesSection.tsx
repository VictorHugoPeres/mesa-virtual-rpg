"use client";

import {
  FMCharacterData,
  detectConsumableEffect,
  applyConsumableUse,
} from "@/systems/feiticeiros-e-maldicoes";
import { useDialog } from "@/core/ui";
import { Backpack, Sparkles } from "lucide-react";

interface MobileConsumablesSectionProps {
  sheet: FMCharacterData;
  onUpdateSheet: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

export function MobileConsumablesSection({
  sheet,
  onUpdateSheet,
}: MobileConsumablesSectionProps) {
  const { toast } = useDialog();
  const consumables = (sheet.inventory || [])
    .map((item, idx) => ({
      item,
      idx,
      effect: detectConsumableEffect(item.name, item.description),
    }))
    .filter((entry) => entry.effect !== null);

  if (consumables.length === 0) return null;

  function handleUse(idx: number) {
    const entry = consumables.find((c) => c.idx === idx);
    if (!entry || !entry.effect) return;
    let msg = "";
    onUpdateSheet((prev) => {
      const res = applyConsumableUse(prev, idx, entry.effect!);
      msg = res.feedback;
      return res.next;
    });
    if (msg) toast.success(msg);
  }

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
        <Backpack className="w-3.5 h-3.5 text-emerald-400" />
        Consumíveis Rápidos ({consumables.length})
      </span>

      <div className="space-y-2">
        {consumables.map(({ item, idx, effect }) => (
          <div
            key={item.id || idx}
            className="p-3 rounded-2xl bg-[#14161A] border border-[#23272F] flex items-center justify-between gap-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="font-bold text-zinc-100 truncate">{item.name}</h4>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#0B0C0E] border border-[#23272F] text-amber-300 shrink-0">
                  x{item.quantity}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                {effect?.fullHp
                  ? "Restaura PV máximo + PV temp"
                  : effect?.resource === "hp"
                  ? `Cura +${effect.amount} PV`
                  : effect?.resource === "stamina"
                  ? `Recupera +${effect.amount} Estamina`
                  : `Recupera +${effect?.amount} PE`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleUse(idx)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" /> Usar (-1)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
