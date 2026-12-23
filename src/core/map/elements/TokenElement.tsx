"use client";

import { useState, useEffect } from "react";
import { User, Skull } from "lucide-react";
import { MapElement, getHealthColor } from "./elementTypes";
import { TokenLabelMode } from "../../sync/syncTypes";
import { TokenConditionRings, getConditionRingWidth } from "./TokenConditionRings";

interface TokenElementProps {
  element: MapElement;
  gridSize: number;
  isSelected?: boolean;
  labelMode?: TokenLabelMode;
  interactive?: boolean;
}

export function TokenElement({
  element,
  gridSize,
  isSelected,
  labelMode = "turn_hover",
  interactive = true,
}: TokenElementProps) {
  const [imageError, setImageError] = useState(false);
  const sizePx = Math.max(gridSize, element.widthCells * gridSize);
  const health = getHealthColor(element.healthStatus);
  const isThreat = element.tokenType === "THREAT";
  const hasConditions = Boolean(element.conditions && element.conditions.length > 0);
  const ringWidth = hasConditions ? getConditionRingWidth(sizePx) : 0;

  const alwaysShowLabel =
    labelMode === "always" ||
    (labelMode === "turn_hover" && (Boolean(element.isCurrentTurn) || Boolean(isSelected)));
  const hoverOnlyLabel = labelMode === "turn_hover" && interactive && !alwaysShowLabel;
  const shouldRenderLabel = labelMode !== "hidden" && (alwaysShowLabel || hoverOnlyLabel);

  useEffect(() => {
    setImageError(false);
  }, [element.imageUrl]);

  return (
    <div
      className="relative flex flex-col items-center justify-center pointer-events-none select-none"
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        transform: `rotate(${element.rotation || 0}deg)`,
      }}
    >
      {/* Anéis físicos SVG de Condições Ativas colados à borda do Token */}
      {hasConditions && (
        <TokenConditionRings conditions={element.conditions!} sizePx={sizePx} />
      )}

      {/* Círculo do Token com Anel de Vida */}
      <div
        className={`relative z-10 w-full h-full rounded-full overflow-hidden border-[3px] bg-zinc-900 shadow-xl transition-all duration-150 ${
          health.ring
        } ${
          isSelected
            ? "ring-4 ring-emerald-400 ring-offset-2 ring-offset-black scale-105"
            : element.isCurrentTurn
              ? "ring-2 ring-rose-500/90 ring-offset-1 ring-offset-black"
              : "hover:scale-[1.02]"
        }`}
      >
        {element.imageUrl && !imageError ? (
          <img
            src={element.imageUrl}
            alt={element.name}
            draggable={false}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-white font-bold">
            {isThreat ? (
              <Skull className="w-1/2 h-1/2 text-red-400" />
            ) : (
              <User className="w-1/2 h-1/2 text-blue-400" />
            )}
          </div>
        )}

        {/* Badge de tamanho se for maior que 1x1 */}
        {element.widthCells > 1 && (
          <div className="absolute top-1 right-1 px-1 py-0.2 rounded bg-black/80 text-[10px] font-black text-white/90 border border-white/20">
            {element.widthCells}x{element.heightCells}
          </div>
        )}
      </div>

      {/* Rótulo de Nome Discreto (Turno Atual / Hover / Sempre) */}
      {shouldRenderLabel && (
        <div
          title={element.name}
          className={`absolute left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-1.5 py-0.5 rounded bg-black/75 border text-[10px] font-semibold text-zinc-100 shadow max-w-[96px] truncate transition-opacity duration-150 pointer-events-none ${
            element.isCurrentTurn ? "border-rose-500/60" : "border-white/10"
          } ${hoverOnlyLabel ? "opacity-0 group-hover:opacity-100" : "opacity-100"}`}
          style={{ top: `${sizePx + (hasConditions ? ringWidth + 3 : 3)}px` }}
        >
          {element.name}
        </div>
      )}
    </div>
  );
}
