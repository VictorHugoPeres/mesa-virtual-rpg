"use client";

import { useState } from "react";
import { Grid, Eye, EyeOff, Sliders, ChevronUp, Tag } from "lucide-react";
import { GRID_COLOR_PRESETS, TokenLabelMode } from "./mapTypes";

const LABEL_MODE_OPTIONS: { value: TokenLabelMode; short: string; label: string }[] = [
  { value: "turn_hover", short: "Turno/Hover", label: "Turno / Hover" },
  { value: "always", short: "Sempre", label: "Sempre" },
  { value: "hidden", short: "Ocultos", label: "Ocultos" },
];

interface GridControlsOverlayProps {
  gridEnabled: boolean;
  gridSize: number;
  gridColor: string;
  gridOpacity: number;
  metersPerGrid: number;
  labelMode?: TokenLabelMode;
  onLabelModeChange?: (mode: TokenLabelMode) => void;
  onChange: (updates: {
    gridEnabled?: boolean;
    gridSize?: number;
    gridColor?: string;
    gridOpacity?: number;
    metersPerGrid?: number;
  }) => void;
}

export function GridControlsOverlay({
  gridEnabled,
  gridSize,
  gridColor,
  gridOpacity,
  metersPerGrid,
  labelMode = "turn_hover",
  onLabelModeChange,
  onChange,
}: GridControlsOverlayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const currentLabelOpt = LABEL_MODE_OPTIONS.find((o) => o.value === labelMode) || LABEL_MODE_OPTIONS[0];
  const cycleLabelMode = () => {
    if (!onLabelModeChange) return;
    const idx = LABEL_MODE_OPTIONS.findIndex((o) => o.value === labelMode);
    const next = LABEL_MODE_OPTIONS[(idx + 1) % LABEL_MODE_OPTIONS.length];
    onLabelModeChange(next.value);
  };

  return (
    <div className="absolute top-4 left-4 z-20 flex flex-col items-start gap-2">
      {/* Botão de Toggle Rápido / Expandir Painel */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#14161A]/90 backdrop-blur-md border border-[#23272F] shadow-xl text-xs">
        <button
          type="button"
          onClick={() => onChange({ gridEnabled: !Boolean(gridEnabled) })}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
            gridEnabled
              ? "bg-emerald-600/90 text-white shadow-md shadow-emerald-950/30 border border-emerald-400/50"
              : "bg-[#0B0C0E] text-zinc-400 border border-[#23272F] hover:text-zinc-200"
          }`}
          title={gridEnabled ? "Clique para desligar a grade" : "Clique para ligar a grade"}
        >
          {gridEnabled ? (
            <Eye className="w-3.5 h-3.5 text-white" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
          )}
          <span>{gridEnabled ? "Grade: Ligada" : "Grade: Desligada"}</span>
        </button>

        {onLabelModeChange && (
          <button
            type="button"
            onClick={cycleLabelMode}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold bg-[#0B0C0E] hover:bg-[#1A1D24] text-zinc-200 border border-[#23272F] transition-colors cursor-pointer"
            title="Alternar exibição dos nomes dos tokens (sincronizado com a TV e Celular)"
          >
            <Tag className="w-3.5 h-3.5 text-zinc-400" />
            <span>Nomes: {currentLabelOpt.short}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          title="Configurações da Grade"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>

      {/* Painel de Ajustes Expandido */}
      {isExpanded && (
        <div className="w-72 p-4 rounded-xl bg-[#14161A]/95 backdrop-blur-md border border-[#23272F] shadow-2xl text-xs space-y-3.5 text-white animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b border-[#23272F] pb-2">
            <span className="font-bold flex items-center gap-1.5 text-emerald-400">
              <Grid className="w-4 h-4" /> Ajuste do Grid
            </span>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="text-zinc-400 hover:text-white"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>

          {/* Tamanho da Célula */}
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-zinc-400">Tamanho da Célula</span>
              <span className="font-mono text-emerald-400">{gridSize}px</span>
            </div>
            <input
              type="range"
              min="20"
              max="150"
              step="2"
              value={gridSize ?? 50}
              onChange={(e) => onChange({ gridSize: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Opacidade da Grade */}
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-zinc-400">Opacidade</span>
              <span className="font-mono text-emerald-400">{Math.round((gridOpacity ?? 0.25) * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={gridOpacity ?? 0.25}
              onChange={(e) => onChange({ gridOpacity: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Cor da Grade */}
          <div>
            <span className="block text-zinc-400 font-semibold mb-1.5">Cor da Grade</span>
            <div className="flex items-center gap-1.5">
              {GRID_COLOR_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => onChange({ gridColor: p.value })}
                  className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                    (gridColor || "#ffffff").toLowerCase() === p.value.toLowerCase()
                      ? "ring-2 ring-emerald-400 scale-110"
                      : "border-white/30 hover:scale-105"
                  }`}
                  style={{ backgroundColor: p.value }}
                  title={p.name}
                />
              ))}
              <input
                type="color"
                value={gridColor || "#ffffff"}
                onChange={(e) => onChange({ gridColor: e.target.value })}
                className="w-6 h-6 rounded border border-white/30 bg-transparent cursor-pointer ml-auto"
                title="Cor customizada"
              />
            </div>
          </div>

          {/* Escala (Metros por Quadrado) */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-zinc-400 font-semibold">Escala / Quadrado</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={metersPerGrid ?? 1.5}
                onChange={(e) => onChange({ metersPerGrid: Number(e.target.value) || 1.5 })}
                className="w-14 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-center font-bold text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-zinc-400 font-bold">m</span>
            </div>
          </div>

          {/* Exibição dos Nomes dos Tokens */}
          {onLabelModeChange && (
            <div className="border-t border-white/10 pt-2.5 space-y-1.5">
              <span className="block text-zinc-400 font-semibold">Nomes dos Tokens</span>
              <div className="grid grid-cols-3 gap-1">
                {LABEL_MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onLabelModeChange(opt.value)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      labelMode === opt.value
                        ? "bg-rose-600/90 text-white border-rose-500/60"
                        : "bg-[#0B0C0E] text-zinc-400 border-[#23272F] hover:text-zinc-200 hover:bg-[#1A1D24]"
                    }`}
                  >
                    {opt.short}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
