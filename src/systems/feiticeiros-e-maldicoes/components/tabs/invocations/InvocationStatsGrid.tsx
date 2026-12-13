"use client";

import { ATTRIBUTE_KEYS, getModifier } from "@/systems/feiticeiros-e-maldicoes";
import { Shield, Heart, Footprints } from "lucide-react";
import type { InvocationItem } from "./InvocationCard";

interface InvocationStatsGridProps {
  inv: InvocationItem;
  idx: number;
  onUpdate: (idx: number, updater: (prev: InvocationItem) => InvocationItem) => void;
}

export function InvocationStatsGrid({ inv, idx, onUpdate }: InvocationStatsGridProps) {
  return (
    <>
      {/* Status rápidos: PV, Defesa, Movimento */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold text-rose-400 uppercase">
            <Heart className="w-3 h-3" /> PV
          </span>
          <div className="flex items-center justify-center gap-1 mt-1">
            <input
              type="number"
              value={inv.hpCurrent}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0;
                onUpdate(idx, (prev) => ({ ...prev, hpCurrent: val }));
              }}
              className="w-10 text-center font-bold text-sm text-zinc-100 bg-transparent focus:outline-none"
            />
            <span className="text-xs text-zinc-500">/</span>
            <input
              type="number"
              value={inv.hpMax}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0;
                onUpdate(idx, (prev) => ({ ...prev, hpMax: val }));
              }}
              className="w-10 text-center text-xs text-zinc-400 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div className="p-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold text-zinc-300 uppercase">
            <Shield className="w-3 h-3" /> Defesa
          </span>
          <input
            type="number"
            value={inv.ca}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 0;
              onUpdate(idx, (prev) => ({ ...prev, ca: val }));
            }}
            className="w-full text-center font-bold text-sm text-zinc-100 bg-transparent mt-1 focus:outline-none"
          />
        </div>

        <div className="p-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold text-zinc-400 uppercase">
            <Footprints className="w-3 h-3" /> Mov.
          </span>
          <div className="flex items-center justify-center gap-0.5 mt-1">
            <input
              type="number"
              step="0.5"
              value={inv.movement}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                onUpdate(idx, (prev) => ({ ...prev, movement: val }));
              }}
              className="w-12 text-center font-bold text-sm text-zinc-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <span className="text-[10px] text-zinc-500">m</span>
          </div>
        </div>
      </div>

      {/* Atributos */}
      <div className="grid grid-cols-6 gap-1 text-center">
        {ATTRIBUTE_KEYS.map((k) => {
          const val = inv.attributes[k] ?? 10;
          const mod = getModifier(val);
          return (
            <div key={k} className="p-1 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
              <p className="text-[9px] font-bold text-zinc-500">{k}</p>
              <input
                type="number"
                value={val}
                onChange={(e) => {
                  const num = parseInt(e.target.value) || 0;
                  onUpdate(idx, (prev) => ({
                    ...prev,
                    attributes: { ...prev.attributes, [k]: num },
                  }));
                }}
                className="w-full text-center text-xs font-bold text-zinc-100 bg-transparent focus:outline-none"
              />
              <p className={`text-[9px] font-mono font-semibold ${mod >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {mod >= 0 ? `+${mod}` : mod}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}
