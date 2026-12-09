"use client";

import { useState } from "react";
import {
  ENEMY_TIERS,
  ENEMY_DIFFICULTIES,
  ENEMY_SIZES,
  TIER_ND_LIMITS,
  TIER_PLAYERS_RECOMMENDED,
  ENEMY_ORIGINS,
  ENEMY_DOTES_PRESETS,
  EnemyTier,
  EnemyDifficulty,
  EnemySize,
  EnemyOriginId,
  generateEnemyStatsV25,
  GeneratedEnemyStats,
} from "../../data/bestiary";
import { Zap, Plus, Check } from "lucide-react";

interface EnemyGeneratorPanelProps {
  currentTraits: string;
  onApplyGenerated: (
    stats: GeneratedEnemyStats,
    originTraits: string,
    isRestringido: boolean
  ) => void;
  onToggleDote: (doteSummary: string) => void;
}

export function EnemyGeneratorPanel({
  currentTraits,
  onApplyGenerated,
  onToggleDote,
}: EnemyGeneratorPanelProps) {
  const [nd, setNd] = useState(4);
  const [tier, setTier] = useState<EnemyTier>("Comum");
  const [difficulty, setDifficulty] = useState<EnemyDifficulty>("Intermediário");
  const [size, setSize] = useState<EnemySize>("Médio");
  const [originId, setOriginId] = useState<EnemyOriginId>("maldicao");
  const [prolonged, setProlonged] = useState(false);
  const [lastInfo, setLastInfo] = useState<string>("");

  const limits = TIER_ND_LIMITS[tier];

  function handleTierChange(nextTier: EnemyTier) {
    setTier(nextTier);
    const l = TIER_ND_LIMITS[nextTier];
    if (nd < l.min) setNd(l.min);
    if (nd > l.max) setNd(l.max);
  }

  function handleCalculate() {
    const stats = generateEnemyStatsV25({
      nd,
      tier,
      difficulty,
      size,
      prolongedCombat: prolonged,
    });
    const origin = ENEMY_ORIGINS.find((o) => o.id === originId);
    const headerLine = `[Grimório v2.5 • ND ${stats.nd} ${stats.tier} (${stats.difficulty}) • BT +${stats.bt}]\nAções: ${stats.actionsSummary} | CD ${stats.dc} | TR +${stats.savingThrowBonus} | Atenção ${stats.attention} | RD Geral ${stats.generalRD}`;
    const fullTraits = origin ? `${headerLine}\n\n${origin.traitsText}` : headerLine;

    setLastInfo(
      `${stats.grade} • PV ${stats.hp} • DEF ${stats.defense} • PE ${originId === "restringido" ? 0 : stats.pe} • Acerto +${stats.attackBonus} • Dano ${stats.suggestedDamageDice} • CD ${stats.dc}`
    );
    onApplyGenerated(stats, fullTraits, originId === "restringido");
  }

  return (
    <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
            <Zap className="w-4 h-4" /> Gerador Automático (Grimório v2.5)
          </span>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            Grupo esperado: Lacaio (1 jog.) • Capanga (1 jog.) • Comum (2 jog.) • Desafio (4 jog.) • Calamidade (6 jog.)
          </p>
        </div>
        <button
          type="button"
          onClick={handleCalculate}
          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
        >
          Calcular Status v2.5
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
            ND ({limits.min}–{limits.max})
          </label>
          <input
            type="number"
            min={limits.min}
            max={limits.max}
            value={nd}
            onChange={(e) => setNd(Math.max(limits.min, Math.min(limits.max, Number(e.target.value) || limits.min)))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100 font-bold"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
            Patamar ({TIER_PLAYERS_RECOMMENDED[tier]})
          </label>
          <select
            value={tier}
            onChange={(e) => handleTierChange(e.target.value as EnemyTier)}
            className="w-full px-2 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100"
          >
            {ENEMY_TIERS.map((t) => (
              <option key={t} value={t}>{t} ({TIER_PLAYERS_RECOMMENDED[t]})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Dificuldade</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as EnemyDifficulty)}
            className="w-full px-2 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100"
          >
            {ENEMY_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Tamanho</label>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value as EnemySize)}
            className="w-full px-2 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100"
          >
            {ENEMY_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Origem</label>
          <select
            value={originId}
            onChange={(e) => setOriginId(e.target.value as EnemyOriginId)}
            className="w-full px-2 py-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100"
          >
            {ENEMY_ORIGINS.map((o) => (
              <option key={o.id} value={o.id}>{o.name.split(" (")[0]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <label className="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={prolonged}
            onChange={(e) => setProlonged(e.target.checked)}
            className="rounded border-zinc-700 text-rose-600 focus:ring-0"
          />
          <span>Combate Prolongado (2× PV para &gt; 3 rodadas)</span>
        </label>

        {lastInfo && (
          <span className="font-mono text-emerald-400 font-semibold">{lastInfo}</span>
        )}
      </div>

      {/* Seletor rápido de Dotes & Características (Toggle sem duplicar) */}
      <div className="pt-1.5 border-t border-[#23272F]">
        <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1.5">
          Dotes / Características Rápidas (clique para ativar ou remover):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ENEMY_DOTES_PRESETS.map((d) => {
            const isAdded = currentTraits.includes(d.summary);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onToggleDote(d.summary)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] cursor-pointer transition-colors ${
                  isAdded
                    ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300 font-semibold"
                    : "bg-[#14161A] hover:bg-[#1A1D24] border-[#23272F] hover:border-white/20 text-zinc-300"
                }`}
                title={d.summary}
              >
                {isAdded ? (
                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                ) : (
                  <Plus className="w-2.5 h-2.5 text-rose-400" />
                )}
                {d.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
