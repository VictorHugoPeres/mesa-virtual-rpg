"use client";

import { Swords } from "lucide-react";
import { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { useDice } from "@/core/dice/DiceContext";

interface MobileWeaponsSectionProps {
  sheet: FMCharacterData;
  characterName: string;
  characterId: string;
  campaignId: string;
}

export function MobileWeaponsSection({
  sheet,
  characterName,
  characterId,
  campaignId,
}: MobileWeaponsSectionProps) {
  const { openRoller } = useDice();

  if (!sheet.weapons?.length) return null;

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
        <Swords className="w-3.5 h-3.5 text-blue-400" /> Armas & Ataques
      </span>
      <div className="space-y-2">
        {sheet.weapons.map((wpn, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] flex items-center justify-between"
          >
            <div>
              <h4 className="font-bold text-xs text-zinc-100">{wpn.name}</h4>
              <p className="text-[11px] text-zinc-400">
                Dano: {wpn.damage} ({wpn.damageType}) • Crit: {wpn.critical}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openRoller({
                    label: `Ataque: ${wpn.name}`,
                    modifier: wpn.attackBonus ?? 0,
                    defaultDice: "1d20",
                    roller: characterName,
                    characterId,
                    campaignId,
                    linkedDamage: wpn.damage?.trim() || undefined,
                    kind: "attack",
                    critical: wpn.critical,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] cursor-pointer transition-colors"
              >
                Ataque (+{wpn.attackBonus})
              </button>
              <button
                type="button"
                onClick={() =>
                  openRoller({
                    label: `Dano: ${wpn.name}`,
                    modifier: 0,
                    defaultDice: wpn.damage || "1d6",
                    roller: characterName,
                    characterId,
                    campaignId,
                    kind: "damage",
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#1A1D24] hover:bg-[#23272F] border border-[#23272F] text-rose-300 font-bold text-[11px] cursor-pointer transition-colors"
              >
                Dano
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
