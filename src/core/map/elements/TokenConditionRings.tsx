"use client";

import { useId } from "react";

const CONDITION_COLORS: Record<string, { bg: string; text: string }> = {
  Cego: { bg: "#64748b", text: "#f8fafc" },            // cinza-esverdeado
  Amedrontado: { bg: "#dc2626", text: "#ffffff" },     // vermelho/rosa
  Agarrado: { bg: "#475569", text: "#e2e8f0" },        // azul aço
  Atordoado: { bg: "#84cc16", text: "#09090b" },       // verde-limão
  Caído: { bg: "#b45309", text: "#fef3c7" },           // marrom/âmbar
  Envenenado: { bg: "#10b981", text: "#052e16" },      // esmeralda
  Paralisado: { bg: "#166534", text: "#dcfce7" },      // verde escuro
  Invisível: { bg: "#f9a8d4", text: "#4a044e" },       // rosa claro
  Exposto: { bg: "#f97316", text: "#fff7ed" },         // laranja
  Incapacitado: { bg: "#78350f", text: "#fef3c7" },    // marrom escuro
  Desprevenido: { bg: "#06b6d4", text: "#083344" },    // ciano
  Confuso: { bg: "#9333ea", text: "#f3e8ff" },         // roxo
  Enfeitiçado: { bg: "#ec4899", text: "#fdf2f8" },     // pink
  Exausto: { bg: "#71717a", text: "#f4f4f5" },         // zinco
  Inconsciente: { bg: "#1f2937", text: "#e5e7eb" },    // grafite
  Petrificado: { bg: "#a8a29e", text: "#1c1917" },     // pedra
  Restringido: { bg: "#2563eb", text: "#eff6ff" },     // azul
  Surdo: { bg: "#6366f1", text: "#eef2ff" },           // índigo
};

const DEFAULT_COLOR = { bg: "#52525b", text: "#f4f4f5" };

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number, reverse = false) {
  const s = polar(cx, cy, r, reverse ? endDeg : startDeg);
  const e = polar(cx, cy, r, reverse ? startDeg : endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = reverse ? 0 : 1;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} ${sweep} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

interface TokenConditionRingsProps {
  conditions: string[];
  sizePx: number;
}

export function getConditionRingWidth(sizePx: number): number {
  return Math.max(10, Math.min(15, Math.round(sizePx * 0.19)));
}

export function TokenConditionRings({ conditions, sizePx }: TokenConditionRingsProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  if (!conditions || conditions.length === 0) return null;

  const ringWidth = getConditionRingWidth(sizePx);
  const outerSize = sizePx + ringWidth * 2;
  const cx = outerSize / 2;
  const cy = outerSize / 2;
  // Raio interno colado exatamente na borda do token (sem vão)
  const r = sizePx / 2 + ringWidth / 2 - 0.5;
  const fontSize = Math.max(6, Math.min(9.5, ringWidth * 0.62));
  const count = conditions.length;

  return (
    <svg
      width={outerSize}
      height={outerSize}
      viewBox={`0 0 ${outerSize} ${outerSize}`}
      className="absolute pointer-events-none select-none z-20"
      style={{
        left: `${-(outerSize - sizePx) / 2}px`,
        top: `${-(outerSize - sizePx) / 2}px`,
        overflow: "visible",
      }}
    >
      <title>{`Condições ativas: ${conditions.join(", ")}`}</title>
      <defs>
        {count === 1 ? (
          <>
            <path id={`ring-top-${uid}`} d={arcPath(cx, cy, r, -90, 90, false)} />
            <path id={`ring-bot-${uid}`} d={arcPath(cx, cy, r, 90, 270, true)} />
          </>
        ) : (
          conditions.map((_c, idx) => {
            const step = 360 / count;
            const start = idx * step + 1.5;
            const end = (idx + 1) * step - 1.5;
            const mid = (start + end) / 2;
            // Inverte texto no hemisfério inferior para ficar legível de pé
            const normMid = ((mid % 360) + 360) % 360;
            const isBottom = normMid > 90 && normMid < 270;
            return (
              <path
                key={idx}
                id={`ring-arc-${uid}-${idx}`}
                d={arcPath(cx, cy, r, start, end, isBottom)}
              />
            );
          })
        )}
      </defs>

      {count === 1 ? (
        (() => {
          const cond = conditions[0];
          const col = CONDITION_COLORS[cond] ?? DEFAULT_COLOR;
          return (
            <g>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={col.bg}
                strokeWidth={ringWidth}
                opacity={0.95}
              />
              <circle
                cx={cx}
                cy={cy}
                r={r + ringWidth / 2}
                fill="none"
                stroke="rgba(0,0,0,0.55)"
                strokeWidth={1}
              />
              <text
                fill={col.text}
                fontSize={fontSize}
                fontWeight={800}
                letterSpacing="0.06em"
                dominantBaseline="central"
              >
                <textPath href={`#ring-top-${uid}`} startOffset="50%" textAnchor="middle">
                  {cond.toUpperCase()}
                </textPath>
              </text>
              <text
                fill={col.text}
                fontSize={fontSize}
                fontWeight={800}
                letterSpacing="0.06em"
                dominantBaseline="central"
              >
                <textPath href={`#ring-bot-${uid}`} startOffset="50%" textAnchor="middle">
                  {cond.toUpperCase()}
                </textPath>
              </text>
            </g>
          );
        })()
      ) : (
        conditions.map((cond, idx) => {
          const col = CONDITION_COLORS[cond] ?? DEFAULT_COLOR;
          const step = 360 / count;
          const start = idx * step + 1;
          const end = (idx + 1) * step - 1;
          const label = cond.length > 11 && count >= 3 ? `${cond.slice(0, 9)}…` : cond;
          return (
            <g key={`${cond}-${idx}`}>
              <path
                d={arcPath(cx, cy, r, start, end, false)}
                fill="none"
                stroke={col.bg}
                strokeWidth={ringWidth}
                strokeLinecap="butt"
                opacity={0.95}
              />
              <text
                fill={col.text}
                fontSize={count >= 4 ? Math.max(5.5, fontSize - 1) : fontSize}
                fontWeight={800}
                letterSpacing="0.04em"
                dominantBaseline="central"
              >
                <textPath href={`#ring-arc-${uid}-${idx}`} startOffset="50%" textAnchor="middle">
                  {label.toUpperCase()}
                </textPath>
              </text>
            </g>
          );
        })
      )}
    </svg>
  );
}
