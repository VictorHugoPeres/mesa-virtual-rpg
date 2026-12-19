"use client";

import { useMemo, useState } from "react";
import { Search, Lock, CheckCircle2, AlertTriangle, Plus, Minus, Info } from "lucide-react";
import {
  FMCharacterData,
  APTITUDES_CATALOG,
  AptitudeArea,
  checkRequirements,
  getFullDescription,
} from "@/systems/feiticeiros-e-maldicoes";
import { LevelUpDetailItem, LevelUpDetailModal } from "./LevelUpDetailModal";

type AptKey = "aura" | "control" | "barrier" | "domain" | "rct";

const APT_LABELS: { key: AptKey; label: string }[] = [
  { key: "aura", label: "Aura" },
  { key: "control", label: "Controle e Leitura" },
  { key: "barrier", label: "Barreira" },
  { key: "domain", label: "Domínio" },
  { key: "rct", label: "Energia Reversa" },
];

const CATEGORIES: ("Todas" | AptitudeArea)[] = [
  "Todas",
  "Aura",
  "Controle e Leitura",
  "Barreira",
  "Domínio",
  "Energia Reversa",
  "Especiais",
];

interface LevelUpAptitudePickerProps {
  data: FMCharacterData;
  targetLevel: number;
  aptitudeLevelPoints: number;
  aptitudeLevelIncreases: Partial<Record<AptKey, number>>;
  onChangeLevelIncreases: (next: Partial<Record<AptKey, number>>) => void;
  chosenAptitude: { name: string; category: AptitudeArea; description: string } | undefined;
  onSelectAptitude: (apt: { name: string; category: AptitudeArea; description: string } | undefined) => void;
  ignorePrereqs: boolean;
}

export function LevelUpAptitudePicker({
  data,
  targetLevel,
  aptitudeLevelPoints,
  aptitudeLevelIncreases,
  onChangeLevelIncreases,
  chosenAptitude,
  onSelectAptitude,
  ignorePrereqs,
}: LevelUpAptitudePickerProps) {
  const [category, setCategory] = useState<"Todas" | AptitudeArea>("Todas");
  const [search, setSearch] = useState("");
  const [detailItem, setDetailItem] = useState<{
    modal: LevelUpDetailItem;
    selectPayload: { name: string; category: AptitudeArea; description: string };
  } | null>(null);

  const spentPts = Object.values(aptitudeLevelIncreases).reduce((a, b) => a + (b ?? 0), 0);
  const remainingPts = aptitudeLevelPoints - spentPts;
  const currentApts = data.cursedProfile?.aptitudes ?? { aura: 0, control: 0, barrier: 0, domain: 0, rct: 0, special: 0 };

  const overflowCount = useMemo(() => {
    let over = 0;
    for (const { key } of APT_LABELS) {
      const next = (currentApts[key] ?? 0) + (aptitudeLevelIncreases[key] ?? 0);
      if (next > 5) over += next - 5;
    }
    return over;
  }, [currentApts, aptitudeLevelIncreases]);

  const previewData = useMemo(
    () => ({
      ...data,
      cursedProfile: {
        ...data.cursedProfile,
        aptitudes: {
          ...currentApts,
          aura: (currentApts.aura ?? 0) + (aptitudeLevelIncreases.aura ?? 0),
          control: (currentApts.control ?? 0) + (aptitudeLevelIncreases.control ?? 0),
          barrier: (currentApts.barrier ?? 0) + (aptitudeLevelIncreases.barrier ?? 0),
          domain: (currentApts.domain ?? 0) + (aptitudeLevelIncreases.domain ?? 0),
          rct: (currentApts.rct ?? 0) + (aptitudeLevelIncreases.rct ?? 0),
        },
      },
    }),
    [data, currentApts, aptitudeLevelIncreases]
  );

  const ownedNames = useMemo(
    () => new Set((data.learnedAptitudes ?? []).map((a) => a.name.toLowerCase())),
    [data.learnedAptitudes]
  );

  const filteredAptitudes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return APTITUDES_CATALOG.filter((apt) => {
      if (category !== "Todas" && apt.category !== category) return false;
      if (q && !apt.name.toLowerCase().includes(q) && !apt.description.toLowerCase().includes(q)) return false;
      return true;
    }).map((apt) => ({
      ...apt,
      owned: ownedNames.has(apt.name.toLowerCase()),
      check: checkRequirements(previewData, apt.requirements, targetLevel),
    }));
  }, [category, search, ownedNames, previewData, targetLevel]);

  const adjustLevel = (key: AptKey, delta: number) => {
    const curDelta = aptitudeLevelIncreases[key] ?? 0;
    if (delta > 0 && remainingPts <= 0) return;
    if (delta < 0 && curDelta <= 0) return;
    onChangeLevelIncreases({ ...aptitudeLevelIncreases, [key]: curDelta + delta });
  };

  return (
    <div className="space-y-4">
      {aptitudeLevelPoints > 0 && (
        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Níveis de Aptidão (+{aptitudeLevelPoints})
            </h4>
            <span className="text-[11px] font-mono font-bold text-sky-400">
              Restantes: {remainingPts}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {APT_LABELS.map(({ key, label }) => {
              const cur = currentApts[key] ?? 0;
              const add = aptitudeLevelIncreases[key] ?? 0;
              const next = cur + add;
              return (
                <div
                  key={key}
                  className="p-2.5 rounded-lg bg-[#0B0C0E] border border-[#23272F] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-zinc-200">{label}</p>
                    <p className="text-[10px] font-mono text-zinc-400">
                      Nível {cur} {add > 0 ? `→ ${Math.min(5, next)}` : ""}
                      {next > 5 && <span className="text-amber-300"> (excedente)</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={add <= 0}
                      onClick={() => adjustLevel(key, -1)}
                      className="w-7 h-7 rounded bg-[#14161A] border border-[#23272F] flex items-center justify-center text-zinc-300 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-xs font-mono font-bold text-zinc-100">{add}</span>
                    <button
                      type="button"
                      disabled={remainingPts <= 0}
                      onClick={() => adjustLevel(key, 1)}
                      className="w-7 h-7 rounded bg-[#14161A] border border-[#23272F] flex items-center justify-center text-zinc-300 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {overflowCount > 0 && (
            <p className="text-[11px] text-amber-300 flex items-start gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Teto máximo é 5 (p. 366): {overflowCount} ponto(s) acima de 5 serão convertidos em Aptidão Amaldiçoada gratuita daquela área.
              </span>
            </p>
          )}
        </div>
      )}

      <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            1 Aptidão Amaldiçoada do Nível
          </h4>
          {chosenAptitude && (
            <span className="text-[10px] font-semibold text-emerald-400">✓ {chosenAptitude.name}</span>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                category === cat
                  ? "bg-rose-500/15 border-rose-500 text-rose-300"
                  : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar aptidão amaldiçoada..."
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
          {filteredAptitudes.map((apt) => {
            const locked = (!apt.check.met && !ignorePrereqs) || apt.owned;
            const isSelected = chosenAptitude?.name === apt.name;
            const openDetail = () =>
              setDetailItem({
                modal: {
                  id: apt.id,
                  name: apt.name,
                  badge: apt.category,
                  pageLabel: `p. ${apt.page}`,
                  summary: apt.description,
                  fullDescription: apt.fullDescription || getFullDescription(apt.id) || apt.description,
                  prerequisites: apt.prerequisites,
                  met: apt.check.met,
                  missingReasons: apt.check.reasons,
                  owned: apt.owned,
                  locked,
                },
                selectPayload: {
                  name: apt.name,
                  category: apt.category,
                  description: apt.fullDescription || getFullDescription(apt.id) || apt.description,
                },
              });
            return (
              <div
                key={apt.id}
                onClick={() => {
                  if (!locked) {
                    onSelectAptitude(
                      isSelected
                        ? undefined
                        : {
                            name: apt.name,
                            category: apt.category,
                            description: apt.fullDescription || getFullDescription(apt.id) || apt.description,
                          }
                    );
                  }
                }}
                className={`w-full p-2.5 rounded-lg border text-left transition-colors ${
                  locked
                    ? "bg-[#0B0C0E] border-[#23272F] opacity-65"
                    : isSelected
                    ? "bg-rose-500/10 border-rose-500 cursor-pointer"
                    : "bg-[#0B0C0E] border-[#23272F] hover:bg-[#1A1D24] cursor-pointer"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                      {apt.name}
                      {!apt.owned && locked && <Lock className="w-3 h-3 text-zinc-500" />}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{apt.description}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail();
                      }}
                      className="px-2 py-1 rounded bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-[10px] font-semibold text-zinc-200 flex items-center gap-1 cursor-pointer"
                      title="Ver detalhes completos"
                    >
                      <Info className="w-3 h-3 text-zinc-400" />
                      Detalhes
                    </button>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-rose-400" />}
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-zinc-500">{apt.category} • p.{apt.page}</span>
                  {!apt.check.met && apt.check.reasons.length > 0 && (
                    <p className="text-[10px] text-amber-300">Req.: {apt.check.reasons.join(" • ")}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <LevelUpDetailModal
        item={detailItem?.modal ?? null}
        onClose={() => setDetailItem(null)}
        isSelected={detailItem ? chosenAptitude?.name === detailItem.modal.name : false}
        onSelect={() => {
          if (!detailItem) return;
          const isCur = chosenAptitude?.name === detailItem.modal.name;
          onSelectAptitude(isCur ? undefined : detailItem.selectPayload);
        }}
      />
    </div>
  );
}
