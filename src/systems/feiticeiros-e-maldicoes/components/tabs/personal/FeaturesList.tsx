"use client";

import { useState } from "react";
import { FMCharacterData, getFullDescriptionByName } from "@/systems/feiticeiros-e-maldicoes";
import { generateId } from "@/lib/id";
import { Plus, Trash2, Info, ChevronDown, ChevronUp } from "lucide-react";

interface FeaturesListProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

export function FeaturesList({ data, onChange }: FeaturesListProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleExpand = (key: string) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  return (
    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-default)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Habilidades de Especialização & Características
        </h3>
        <button
          onClick={() => {
            onChange((prev) => ({
              ...prev,
              features: [
                ...prev.features,
                {
                  id: generateId("feat"),
                  name: "Nova Característica",
                  current: 0,
                  max: 0,
                  cost: "",
                  description: "",
                },
              ],
            }));
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-zinc-200 hover:text-white transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 text-rose-400" /> Adicionar Habilidade
        </button>
      </div>

      {data.features.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)] py-4 text-center">
          Nenhuma habilidade de especialização ou talento registrado.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.features.map((feat, idx) => (
            <div
              key={feat.id || idx}
              className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-default)] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={feat.name}
                  placeholder="Nome da Habilidade / Talento"
                  onChange={(e) => {
                    const val = e.target.value;
                    onChange((prev) => {
                      const features = [...prev.features];
                      features[idx] = { ...features[idx], name: val };
                      return { ...prev, features };
                    });
                  }}
                  className="font-semibold text-sm bg-transparent border-b border-transparent focus:border-blue-500 w-full"
                />
                <input
                  type="text"
                  value={feat.cost}
                  placeholder="Custo (ex: 2 PE)"
                  onChange={(e) => {
                    const val = e.target.value;
                    onChange((prev) => {
                      const features = [...prev.features];
                      features[idx] = { ...features[idx], cost: val };
                      return { ...prev, features };
                    });
                  }}
                  className="text-xs text-right text-blue-400 bg-transparent w-28"
                />
                <button
                  onClick={() => {
                    onChange((prev) => ({
                      ...prev,
                      features: prev.features.filter((_, i) => i !== idx),
                    }));
                  }}
                  className="text-red-400 hover:text-red-300 p-0.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={Math.min(10, Math.max(2, Math.ceil((feat.description?.length || 0) / 85)))}
                placeholder="Descrição do efeito..."
                value={feat.description}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => {
                    const features = [...prev.features];
                    features[idx] = { ...features[idx], description: val };
                    return { ...prev, features };
                  });
                }}
                className="w-full text-xs p-2 rounded bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-secondary)] resize-y leading-relaxed"
              />
              {(() => {
                const official = getFullDescriptionByName(feat.name);
                if (!official || (feat.description && feat.description.length >= official.length * 0.9)) {
                  return null;
                }
                const key = `feat-${feat.id || idx}`;
                const isOpen = !!expanded[key];
                return (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => toggleExpand(key)}
                      className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3 h-3" />
                      {isOpen ? "Ocultar texto completo v2.5" : "Ver texto completo v2.5"}
                      {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    {isOpen && (
                      <div className="p-2.5 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-[11px] text-zinc-300 whitespace-pre-line leading-relaxed">
                        {official}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}

      {/* Talentos registrados via Subir de Nível */}
      {data.talents && data.talents.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[#23272F] space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Talentos ({data.talents.length})
          </h4>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {data.talents.map((tal, idx) => {
              const fullText = getFullDescriptionByName(tal.name) || tal.description;
              return (
                <div
                  key={`${tal.name}-${idx}`}
                  className="p-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-100">{tal.name}</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                      Talento
                    </span>
                  </div>
                  {fullText && (
                    <p className="text-[11px] text-zinc-300 whitespace-pre-line leading-relaxed">{fullText}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
