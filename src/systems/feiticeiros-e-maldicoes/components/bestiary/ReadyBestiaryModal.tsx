"use client";

import { useState } from "react";
import { Portal, useDialog } from "@/core/ui";
import {
  READY_BESTIARY_V06,
  ReadyThreatPreset,
  scaleThreatToV25,
  ENEMY_DIFFICULTIES,
  EnemyDifficulty,
} from "../../data/bestiary";
import { createDefaultCharacter } from "../../defaultCharacter";
import { getModifier } from "../../formulas";
import { X, Search, BookOpen, Scale, AlertTriangle, Loader2 } from "lucide-react";

interface ReadyBestiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
  onImported: () => void;
}

const GRADES = ["TODOS", "4° Grau", "3° Grau", "2° Grau", "1° Grau", "Grau Especial"];

export function ReadyBestiaryModal({
  isOpen,
  onClose,
  campaignId,
  onImported,
}: ReadyBestiaryModalProps) {
  const { toast } = useDialog();
  const [search, setSearch] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("TODOS");
  const [scaleDifficulty, setScaleDifficulty] = useState<EnemyDifficulty>("Intermediário");
  const [importingId, setImportingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const q = search.trim().toLowerCase();
  const filtered = READY_BESTIARY_V06.filter((t) => {
    const matchesGrade = selectedGrade === "TODOS" || t.grade === selectedGrade;
    const matchesQuery =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.tier.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q);
    return matchesGrade && matchesQuery;
  });

  async function handleImport(preset: ReadyThreatPreset, scaled: boolean) {
    setImportingId(preset.id);
    try {
      const source = scaled ? scaleThreatToV25(preset, scaleDifficulty) : preset;
      const charData = createDefaultCharacter(source.name, "NPC", "Lutador", "Inato");
      charData.grade = source.grade;
      charData.hp = { current: source.hp, max: source.hp, temp: 0 };
      charData.energy = { current: source.pe, max: source.pe, temp: 0 };
      charData.defense = {
        natural: source.defense,
        uniform: 0,
        shield: 0,
        dexMod: getModifier(source.attributes.DEX),
        other: 0,
        total: source.defense,
      };
      charData.movement = source.movement;
      charData.attributes = { ...source.attributes };
      charData.initiative = getModifier(source.attributes.DEX);
      charData.weapons = source.attacks.map((a) => ({
        name: a.name,
        attackBonus: a.attackBonus,
        damage: a.damage,
        critical: "20",
        damageType: a.damageType || "Amaldiçoado",
        range: a.range || "1,5m",
      }));
      charData.features = [
        {
          id: `feat-${preset.id}`,
          name: `${source.tier} • ND ${source.nd} (${scaled ? `Escalado v2.5 - ${scaleDifficulty}` : "Original v0.6"})`,
          current: 0,
          max: 0,
          cost: "",
          description: source.traits,
        },
      ];

      const res = await fetch(`/api/campaigns/${campaignId}/characters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: scaled ? `${source.name} [v2.5]` : source.name,
          type: "THREAT",
          data: charData,
        }),
      });

      if (!res.ok) throw new Error("Erro ao importar ameaça");

      toast.success(
        `"${source.name}" importada (${scaled ? `Escalada v2.5 • ${scaleDifficulty}` : "Original v0.6"})!`
      );
      onImported();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível importar a ameaça para o bestiário.");
    } finally {
      setImportingId(null);
    }
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 animate-in fade-in duration-150">
        <div className="w-full max-w-4xl h-[92dvh] sm:h-[85vh] bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">
                  Bestiário Pronto (Grimório v0.6 → Escalonador v2.5)
                </h3>
                <p className="text-xs text-zinc-400">
                  Importe maldições e antagonistas prontos ou recalcule automaticamente para o balanceamento v2.5.
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Aviso de Balanceamento + Controles */}
          <div className="p-3.5 border-b border-[#23272F] bg-[#0B0C0E]/50 space-y-2.5 shrink-0">
            <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Fichas de referência são do <strong>Grimório v0.6</strong>. Use <strong>Importar Escalado (v2.5)</strong> para enfrentar jogadores v2.5.
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-zinc-400">Dificuldade v2.5:</span>
                <select
                  value={scaleDifficulty}
                  onChange={(e) => setScaleDifficulty(e.target.value as EnemyDifficulty)}
                  className="px-2 py-1 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-100 text-xs font-semibold"
                >
                  {ENEMY_DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGrade(g)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer ${
                      selectedGrade === g
                        ? "bg-rose-600 text-white"
                        : "bg-[#0B0C0E] text-zinc-400 hover:text-white border border-[#23272F]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar ameaça..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Lista */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
            {filtered.map((t) => {
              const scaledPreview = scaleThreatToV25(t, scaleDifficulty);
              const busy = importingId === t.id;

              return (
                <div key={t.id} className="p-4 rounded-xl bg-[#0B0C0E] border border-[#23272F] flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-zinc-100">{t.name}</h4>
                        <span className="text-[11px] text-zinc-400">
                          {t.grade} • ND {t.nd} {t.tier} • {t.size}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950/50 text-amber-300 border border-amber-800/40 shrink-0">
                        v0.6
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                      <div className="p-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-400">
                        <span className="block text-[9px] uppercase text-zinc-500">Original v0.6</span>
                        PV {t.hp} • DEF {t.defense} • +{t.attacks[0]?.attackBonus ?? 0}
                      </div>
                      <div className="p-1.5 rounded-lg bg-[#14161A] border border-emerald-800/40 text-emerald-300">
                        <span className="block text-[9px] uppercase text-emerald-400">Escalado v2.5</span>
                        PV {scaledPreview.hp} • DEF {scaledPreview.defense} • +{scaledPreview.attacks[0]?.attackBonus ?? 0}
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-300 line-clamp-2">{t.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleImport(t, false)}
                      className="px-2.5 py-2 rounded-xl bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" /> : "Importar Original (v0.6)"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleImport(t, true)}
                      className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Scale className="w-3.5 h-3.5" /> Escalado (v2.5)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Portal>
  );
}
