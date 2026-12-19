"use client";

import { useMemo, useState } from "react";
import { Search, Lock, CheckCircle2, Sparkles, BookOpen, Info } from "lucide-react";
import {
  FMCharacterData,
  Specialization,
  TALENTS_CATALOG,
  getClassProgression,
  checkRequirements,
  getFullDescription,
} from "@/systems/feiticeiros-e-maldicoes";
import { LevelUpDetailItem, LevelUpDetailModal } from "./LevelUpDetailModal";

interface LevelUpAbilityPickerProps {
  data: FMCharacterData;
  specialization: Specialization;
  targetLevel: number;
  targetClassLevel: number;
  mode: "class" | "talent";
  onChangeMode: (mode: "class" | "talent") => void;
  selectedName: string;
  onSelect: (item: { name: string; description: string } | undefined) => void;
  ignorePrereqs: boolean;
  onToggleIgnorePrereqs: (val: boolean) => void;
}

export function LevelUpAbilityPicker({
  data,
  specialization,
  targetLevel,
  targetClassLevel,
  mode,
  onChangeMode,
  selectedName,
  onSelect,
  ignorePrereqs,
  onToggleIgnorePrereqs,
}: LevelUpAbilityPickerProps) {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [detailItem, setDetailItem] = useState<{
    modal: LevelUpDetailItem;
    selectPayload: { name: string; description: string };
  } | null>(null);

  const ownedNames = useMemo(
    () =>
      new Set([
        ...(data.features ?? []).map((f) => f.name.toLowerCase()),
        ...(data.talents ?? []).map((t) => t.name.toLowerCase()),
      ]),
    [data.features, data.talents]
  );

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (mode === "class") {
      const prog = getClassProgression(specialization);
      return prog.selectableAbilities
        .map((ab) => {
          const levelOk = targetClassLevel >= ab.minLevel;
          const reqCheck = checkRequirements(data, ab.requirements, targetLevel, targetClassLevel);
          const reasons = [...(levelOk ? [] : [`Nível ${ab.minLevel}+ em ${specialization}`]), ...reqCheck.reasons];
          const owned = ownedNames.has(ab.name.toLowerCase());
          return {
            id: ab.id,
            name: ab.name,
            description: ab.summary,
            fullDescription: ab.fullDescription || getFullDescription(ab.id) || ab.summary,
            badge: `Nv ${ab.minLevel} • p. ${ab.page}`,
            pageLabel: `p. ${ab.page}`,
            prereqText: ab.prerequisites,
            met: levelOk && reqCheck.met,
            reasons,
            owned,
          };
        })
        .filter((it) => (!onlyAvailable || (it.met && !it.owned)) && (!q || it.name.toLowerCase().includes(q) || it.description.toLowerCase().includes(q)));
    }

    return TALENTS_CATALOG.map((tal) => {
      const reqCheck = checkRequirements(data, tal.requirements, targetLevel, targetClassLevel);
      const owned = ownedNames.has(tal.name.toLowerCase());
      return {
        id: tal.id,
        name: tal.name,
        description: tal.description,
        fullDescription: tal.fullDescription || getFullDescription(tal.id) || tal.description,
        badge: `${tal.category}${tal.originTag ? ` (${tal.originTag})` : ""} • p. ${tal.page}`,
        pageLabel: `p. ${tal.page}`,
        prereqText: tal.prerequisites,
        met: reqCheck.met,
        reasons: reqCheck.reasons,
        owned,
      };
    }).filter((it) => (!onlyAvailable || (it.met && !it.owned)) && (!q || it.name.toLowerCase().includes(q) || it.description.toLowerCase().includes(q)));
  }, [mode, specialization, targetLevel, targetClassLevel, data, ownedNames, search, onlyAvailable]);

  return (
    <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-400" />
          Habilidade de Especialização ou Talento
        </h4>
        <button
          type="button"
          onClick={() => onToggleIgnorePrereqs(!ignorePrereqs)}
          className={`text-[10px] font-semibold px-2 py-1 rounded-lg border cursor-pointer transition-colors ${
            ignorePrereqs
              ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {ignorePrereqs ? "Ignorando req. (Mestre)" : "Permitir ignorar req. (Mestre)"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            onChangeMode("class");
            onSelect(undefined);
          }}
          className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
            mode === "class"
              ? "bg-rose-500/10 border-rose-500 text-zinc-100"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:bg-[#1A1D24]"
          }`}
        >
          Habilidade ({specialization})
        </button>
        <button
          type="button"
          onClick={() => {
            onChangeMode("talent");
            onSelect(undefined);
          }}
          className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
            mode === "talent"
              ? "bg-rose-500/10 border-rose-500 text-zinc-100"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:bg-[#1A1D24]"
          }`}
        >
          Talento (Geral / Origem)
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar habilidade ou talento..."
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-rose-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyAvailable((v) => !v)}
          className={`h-9 px-3 rounded-lg border text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
            onlyAvailable
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {onlyAvailable ? "✓ Só disponíveis" : "Mostrar todos"}
        </button>
      </div>

      <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
        {items.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-4">
            Nenhum item encontrado com os filtros atuais.
          </p>
        ) : (
          items.map((it) => {
            const locked = (!it.met && !ignorePrereqs) || it.owned;
            const isSelected = selectedName === it.name;
            const openDetail = () =>
              setDetailItem({
                modal: {
                  id: it.id,
                  name: it.name,
                  badge: it.badge,
                  pageLabel: it.pageLabel,
                  summary: it.description,
                  fullDescription: it.fullDescription,
                  prerequisites: it.prereqText,
                  met: it.met,
                  missingReasons: it.reasons,
                  owned: it.owned,
                  locked,
                },
                selectPayload: { name: it.name, description: it.fullDescription },
              });
            return (
              <div
                key={it.id}
                onClick={() => {
                  if (!locked) onSelect(isSelected ? undefined : { name: it.name, description: it.fullDescription });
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
                      {it.name}
                      {it.owned && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-semibold">
                          Já possui
                        </span>
                      )}
                      {!it.owned && locked && <Lock className="w-3 h-3 text-zinc-500" />}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{it.description}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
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
                  <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> {it.badge}
                  </span>
                  {!it.met && it.reasons.length > 0 && (
                    <p className="text-[10px] text-amber-300">Req.: {it.reasons.join(" • ")}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <LevelUpDetailModal
        item={detailItem?.modal ?? null}
        onClose={() => setDetailItem(null)}
        isSelected={detailItem ? selectedName === detailItem.modal.name : false}
        onSelect={() => {
          if (!detailItem) return;
          const isCur = selectedName === detailItem.modal.name;
          onSelect(isCur ? undefined : detailItem.selectPayload);
        }}
      />
    </div>
  );
}
