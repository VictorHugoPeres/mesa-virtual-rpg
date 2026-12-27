"use client";

import { useState } from "react";
import type { TemplateCharacterData } from "../types";

interface TemplateMobileSheetViewProps {
  campaignId: string;
  characterId: string;
  characterName: string;
  initialSheet: TemplateCharacterData;
}

export function TemplateMobileSheetView({
  characterId,
  initialSheet,
}: TemplateMobileSheetViewProps) {
  const [sheet, setSheet] = useState<TemplateCharacterData>(initialSheet);

  async function save(next: TemplateCharacterData) {
    setSheet(next);
    await fetch(`/api/characters/${characterId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: next }),
    }).catch(() => {});
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1.5">
          <div className="text-[10px] font-bold uppercase text-rose-400">PV</div>
          <div className="text-lg font-black text-zinc-100">
            {sheet.hp.current} / {sheet.hp.max}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => save({ ...sheet, hp: { ...sheet.hp, current: Math.max(0, sheet.hp.current - 1) } })}
              className="flex-1 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold cursor-pointer"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => save({ ...sheet, hp: { ...sheet.hp, current: Math.min(sheet.hp.max, sheet.hp.current + 1) } })}
              className="flex-1 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold cursor-pointer"
            >
              +1
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1.5">
          <div className="text-[10px] font-bold uppercase text-sky-400">PM</div>
          <div className="text-lg font-black text-zinc-100">
            {sheet.resource.current} / {sheet.resource.max}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => save({ ...sheet, resource: { ...sheet.resource, current: Math.max(0, sheet.resource.current - 1) } })}
              className="flex-1 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold cursor-pointer"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => save({ ...sheet, resource: { ...sheet.resource, current: Math.min(sheet.resource.max, sheet.resource.current + 1) } })}
              className="flex-1 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-xs font-bold cursor-pointer"
            >
              +1
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(sheet.attributes) as (keyof typeof sheet.attributes)[]).map((key) => (
          <div key={key} className="p-2.5 rounded-xl bg-[#14161A] border border-[#23272F] text-center">
            <div className="text-[10px] font-bold text-zinc-400">{key}</div>
            <div className="text-base font-black text-zinc-100">{sheet.attributes[key]}</div>
          </div>
        ))}
      </div>

      {sheet.notes && (
        <div className="p-3 rounded-xl bg-[#14161A] border border-[#23272F]">
          <div className="text-[10px] font-bold uppercase text-zinc-400 mb-1">Notas</div>
          <p className="text-xs text-zinc-300 whitespace-pre-line">{sheet.notes}</p>
        </div>
      )}
    </div>
  );
}
