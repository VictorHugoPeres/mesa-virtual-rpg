"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Save, CheckCircle2, Loader2 } from "lucide-react";
import type { SystemSheetProps } from "@/core/systems-registry/types";
import { parseTemplateCharacter, type TemplateCharacterData } from "../types";

export function TemplateSheetView({
  characterId,
  campaignId,
  initialName,
  initialType,
  initialAvatarUrl = null,
  initialDataRaw,
}: SystemSheetProps<TemplateCharacterData>) {
  const [name, setName] = useState(initialName);
  const [data, setData] = useState<TemplateCharacterData>(() =>
    parseTemplateCharacter(initialDataRaw)
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/characters/${characterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type: initialType,
          avatarUrl: initialAvatarUrl,
          data,
        }),
      });
      if (res.ok) setSaved(true);
    } finally {
      setSaving(false);
    }
  }, [characterId, name, initialType, initialAvatarUrl, data]);

  return (
    <main className="min-h-screen bg-[#0B0C0E] text-zinc-100 p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      <header className="flex items-center justify-between gap-3 pb-4 border-b border-[#23272F]">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/mestre/${campaignId}`}
            className="p-2 rounded-lg bg-[#14161A] border border-[#23272F] hover:bg-[#1A1D24] text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-xl font-bold bg-transparent border-b border-transparent focus:border-rose-500/60 focus:outline-none text-zinc-100 min-w-0"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : saved ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          {saving ? "Salvando..." : saved ? "Salvo" : "Salvar"}
        </button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1">
          <span className="text-[11px] font-bold uppercase text-rose-400">PV (Vida)</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={data.hp.current}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  hp: { ...prev.hp, current: Number(e.target.value) || 0 },
                }))
              }
              className="w-16 px-2 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-sm font-bold text-center"
            />
            <span className="text-zinc-500">/</span>
            <input
              type="number"
              value={data.hp.max}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  hp: { ...prev.hp, max: Number(e.target.value) || 1 },
                }))
              }
              className="w-16 px-2 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-sm font-bold text-center"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1">
          <span className="text-[11px] font-bold uppercase text-sky-400">PM (Recurso)</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={data.resource.current}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  resource: { ...prev.resource, current: Number(e.target.value) || 0 },
                }))
              }
              className="w-16 px-2 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-sm font-bold text-center"
            />
            <span className="text-zinc-500">/</span>
            <input
              type="number"
              value={data.resource.max}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  resource: { ...prev.resource, max: Number(e.target.value) || 0 },
                }))
              }
              className="w-16 px-2 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-sm font-bold text-center"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1">
          <span className="text-[11px] font-bold uppercase text-zinc-400">Defesa</span>
          <input
            type="number"
            value={data.defense}
            onChange={(e) => setData((prev) => ({ ...prev, defense: Number(e.target.value) || 0 }))}
            className="w-20 px-2 py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-sm font-bold text-center"
          />
        </div>
      </section>

      <section className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Atributos</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {(Object.keys(data.attributes) as (keyof typeof data.attributes)[]).map((key) => (
            <div key={key} className="p-2 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-center space-y-1">
              <div className="text-[10px] font-bold text-zinc-400">{key}</div>
              <input
                type="number"
                value={data.attributes[key]}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    attributes: { ...prev.attributes, [key]: Number(e.target.value) || 0 },
                  }))
                }
                className="w-full text-center bg-transparent text-sm font-black text-zinc-100 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Notas</h2>
        <textarea
          rows={5}
          value={data.notes}
          onChange={(e) => setData((prev) => ({ ...prev, notes: e.target.value }))}
          className="w-full p-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-sm text-zinc-200 focus:outline-none focus:border-rose-500/50"
          placeholder="Escreva habilidades, equipamentos e anotações..."
        />
      </section>
    </main>
  );
}
