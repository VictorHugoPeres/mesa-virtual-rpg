"use client";

import { X, Check, BookOpen, ShieldAlert, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { Portal } from "@/core/ui";

export interface LevelUpDetailItem {
  id: string;
  name: string;
  badge: string;
  pageLabel: string;
  summary: string;
  fullDescription: string;
  prerequisites?: string;
  met: boolean;
  missingReasons: string[];
  owned: boolean;
  locked: boolean;
}

interface LevelUpDetailModalProps {
  item: LevelUpDetailItem | null;
  onClose: () => void;
  onSelect: () => void;
  isSelected: boolean;
  selectLabel?: string;
}

export function LevelUpDetailModal({
  item,
  onClose,
  onSelect,
  isSelected,
  selectLabel = "Selecionar",
}: LevelUpDetailModalProps) {
  if (!item) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/80"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-[#14161A] border border-[#23272F] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-start gap-2.5 min-w-0">
              <Sparkles className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-zinc-100 leading-tight">{item.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#14161A] border border-[#23272F] text-zinc-300">
                    {item.badge}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1.5 font-mono">
                  <BookOpen className="w-3 h-3 text-zinc-500" />
                  Livro Básico v2.5 • {item.pageLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-[#1A1D24] transition-colors cursor-pointer shrink-0"
              aria-label="Fechar detalhes"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1 min-h-0">
            {/* Pré-requisitos */}
            {(item.prerequisites || item.missingReasons.length > 0 || item.owned) && (
              <div
                className={`p-3 rounded-lg border space-y-1.5 ${
                  item.owned
                    ? "bg-zinc-900/60 border-[#23272F]"
                    : item.met
                    ? "bg-emerald-950/25 border-emerald-500/30"
                    : "bg-amber-950/25 border-amber-500/30"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-zinc-300">
                  {item.owned ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />
                      Você já possui este item
                    </>
                  ) : item.met ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Pré-requisitos atendidos
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                      Pré-requisitos pendentes
                    </>
                  )}
                </span>

                {item.prerequisites && (
                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    <strong className="text-zinc-200">Exigido:</strong> {item.prerequisites}
                  </p>
                )}

                {!item.met && item.missingReasons.length > 0 && (
                  <ul className="space-y-0.5 text-[11px] text-amber-300">
                    {item.missingReasons.map((r, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>Falta: {r}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Descrição Completa */}
            <div>
              <h4 className="font-semibold text-zinc-300 uppercase tracking-wider text-[11px] mb-1.5">
                Descrição Completa & Efeitos
              </h4>
              <div className="p-3.5 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
                <p className="text-zinc-200 leading-relaxed whitespace-pre-line">
                  {item.fullDescription}
                </p>
              </div>
            </div>

            {/* Resumo rápido */}
            {item.summary && item.summary !== item.fullDescription && (
              <div className="p-3 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
                <span className="font-semibold text-zinc-400 text-[10px] uppercase tracking-wider block mb-0.5">
                  Resumo Rápido
                </span>
                <p className="text-zinc-300 leading-relaxed">{item.summary}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 px-5 py-3 border-t border-[#23272F] bg-[#0B0C0E] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-zinc-300 hover:text-zinc-100 hover:bg-[#14161A] border border-[#23272F] transition-colors cursor-pointer"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={item.locked && !isSelected}
              onClick={() => {
                onSelect();
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isSelected ? <Check className="w-3.5 h-3.5" /> : null}
              {item.owned
                ? "Já possui"
                : isSelected
                ? "Selecionado"
                : item.locked
                ? "Bloqueado"
                : selectLabel}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
