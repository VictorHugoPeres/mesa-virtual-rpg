"use client";

import { useState } from "react";
import { Portal } from "@/core/ui";
import { getProficiencyBonus } from "../../../formulas";
import {
  TEN_SHADOWS_PRESETS,
  RIKA_STAGES,
  OTHER_TECHNIQUE_PRESETS,
  InvocationPreset,
  getRikaByBT,
} from "../../../data/invocations";
import { X, Search, Plus, Ghost, Sparkles } from "lucide-react";

interface InvocationCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerLevel: number;
  onImportPreset: (preset: InvocationPreset) => void;
}

export function InvocationCatalogModal({
  isOpen,
  onClose,
  ownerLevel,
  onImportPreset,
}: InvocationCatalogModalProps) {
  const ownerBT = getProficiencyBonus(ownerLevel);
  const [tab, setTab] = useState<"dez_sombras" | "especiais">("dez_sombras");
  const [search, setSearch] = useState("");
  const [rikaBT, setRikaBT] = useState<number>(Math.max(2, Math.min(6, ownerBT)));

  if (!isOpen) return null;

  const selectedRika = getRikaByBT(rikaBT);
  const list =
    tab === "dez_sombras"
      ? TEN_SHADOWS_PRESETS
      : [selectedRika, ...OTHER_TECHNIQUE_PRESETS];

  const filtered = list.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sourceTechnique.toLowerCase().includes(q) ||
      p.actionsAndTraits.toLowerCase().includes(q)
    );
  });

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 animate-in fade-in duration-150">
        <div className="w-full max-w-4xl h-[90dvh] sm:h-[85vh] bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Ghost className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">
                  Catálogo de Invocações Prontas
                </h3>
                <p className="text-xs text-zinc-400">
                  Importe com 1 clique os 12 Shikigamis das Dez Sombras, Rika, Garuda, Juiz, Bonecos e Alma Polimórfica.
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filtros */}
          <div className="p-3.5 border-b border-[#23272F] bg-[#0B0C0E]/50 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab("dez_sombras")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  tab === "dez_sombras"
                    ? "bg-rose-600 text-white"
                    : "bg-[#0B0C0E] text-zinc-400 hover:text-white border border-[#23272F]"
                }`}
              >
                Dez Sombras ({TEN_SHADOWS_PRESETS.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("especiais")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  tab === "especiais"
                    ? "bg-rose-600 text-white"
                    : "bg-[#0B0C0E] text-zinc-400 hover:text-white border border-[#23272F]"
                }`}
              >
                Rika & Outras Técnicas ({1 + OTHER_TECHNIQUE_PRESETS.length})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar shikigami ou técnica..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Seletor de Estágio da Rika */}
          {tab === "especiais" && (
            <div className="px-4 py-2.5 border-b border-[#23272F] bg-[#0B0C0E]/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                Estágio da Rika (Seu BT atual: +{ownerBT}):
              </span>
              <div className="flex items-center gap-1">
                {RIKA_STAGES.map((stage) => {
                  const bt = stage.btStage || 2;
                  const active = rikaBT === bt;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setRikaBT(bt)}
                      className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg transition-colors cursor-pointer ${
                        active
                          ? "bg-rose-600 text-white"
                          : "bg-[#14161A] text-zinc-400 hover:text-white border border-[#23272F]"
                      }`}
                    >
                      BT +{bt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lista */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
            {filtered.map((preset) => (
              <div
                key={preset.id}
                className="p-4 rounded-xl bg-[#0B0C0E] border border-[#23272F] hover:border-white/20 flex flex-col justify-between space-y-3 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-100">{preset.name}</h4>
                      <span className="text-[11px] text-zinc-400 block">
                        {preset.sourceTechnique} • {preset.grade}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-sky-950/60 text-sky-300 border border-sky-800/40 shrink-0">
                      {preset.peCost} PE
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#14161A] border border-[#23272F] text-rose-400">PV {preset.hp}</span>
                    <span className="px-2 py-0.5 rounded bg-[#14161A] border border-[#23272F] text-zinc-300">DEF {preset.defense}</span>
                    <span className="px-2 py-0.5 rounded bg-[#14161A] border border-[#23272F] text-zinc-400">MOV {preset.movement}m</span>
                  </div>

                  <p className="text-[11px] text-zinc-300 whitespace-pre-wrap leading-relaxed line-clamp-5">
                    {preset.actionsAndTraits}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onImportPreset(preset);
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Importar para Ficha
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Portal>
  );
}
