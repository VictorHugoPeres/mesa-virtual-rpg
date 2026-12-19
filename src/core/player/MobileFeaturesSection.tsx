"use client";

import { useState } from "react";
import { FMCharacterData, getModifier, getFullDescriptionByName } from "@/systems/feiticeiros-e-maldicoes";
import { useDice } from "@/core/dice/DiceContext";
import { useDialog } from "@/core/ui";
import { Award, Zap, Dices, Heart, ChevronDown, ChevronUp } from "lucide-react";

interface MobileFeaturesSectionProps {
  sheet: FMCharacterData;
  characterName: string;
  characterId: string;
  campaignId: string;
  onUpdateSheet: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

function parsePeCost(cost: string): number {
  const m = (cost || "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function extractFormula(desc: string): string | null {
  const m = desc.match(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/i);
  return m ? m[1].replace(/\s+/g, "") : null;
}

export function MobileFeaturesSection({
  sheet,
  characterName,
  characterId,
  campaignId,
  onUpdateSheet,
}: MobileFeaturesSectionProps) {
  const { openRoller } = useDice();
  const { toast } = useDialog();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleExpand = (key: string) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const features = sheet.features || [];
  const talents = sheet.talents || [];
  const learnedAptitudes = sheet.learnedAptitudes || [];
  if (features.length === 0 && talents.length === 0 && learnedAptitudes.length === 0) return null;

  const keyAttr = sheet.keyAttribute || sheet.cursedProfile?.techniqueAttribute || "SAB";
  const keyMod = getModifier(sheet.attributes?.[keyAttr] ?? 10);

  function handleSpendPe(name: string, peCost: number) {
    const currentPe = sheet.energy?.current ?? 0;
    if (currentPe < peCost) {
      toast.warning(`PE insuficiente para ${name}: requer ${peCost} PE (você tem ${currentPe}).`);
      return;
    }

    onUpdateSheet((prev) => ({
      ...prev,
      energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - peCost) },
    }));

    fetch("/api/rolls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "PHYSICAL",
        campaignId,
        characterId,
        roller: characterName,
        formula: `${peCost} PE`,
        rawRoll: `Usou ${name} (-${peCost} PE)`,
        modifier: 0,
        total: peCost,
        label: `Habilidade: ${name}`,
        isCritical: false,
        isFumble: false,
        showOnTv: true,
      }),
    }).catch((err) => console.warn("Erro ao registrar habilidade:", err));

    toast.success(`${name} ativada (-${peCost} PE)!`);
  }

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
        <Award className="w-3.5 h-3.5 text-rose-500" />
        Habilidades & Talentos ({features.length})
      </span>

      <div className="space-y-2">
        {features.map((feat, idx) => {
          const peCost = parsePeCost(feat.cost);
          const dice = extractFormula(feat.description || "");
          const descLower = (feat.description || "").toLowerCase();
          const isHeal =
            descLower.includes("cura") ||
            descLower.includes("pv tempor") ||
            descLower.includes("restaura pv");
          const addsMod = /\+\s*mod/i.test(feat.description || "");

          return (
            <div
              key={feat.id || idx}
              className="p-3.5 rounded-2xl bg-[#14161A] border border-[#23272F] space-y-2 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-zinc-100 leading-snug">{feat.name}</h4>
                  {peCost > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-400 mt-0.5">
                      <Zap className="w-2.5 h-2.5" /> Custo: {peCost} PE
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {dice && (
                    <button
                      type="button"
                      onClick={() =>
                        openRoller({
                          label: `${isHeal ? "Cura" : "Habilidade"}: ${feat.name}`,
                          modifier: addsMod ? keyMod : 0,
                          defaultDice: dice,
                          roller: characterName,
                          characterId,
                          campaignId,
                          kind: isHeal ? "heal" : "damage",
                          healAsTemp: descLower.includes("pv tempor"),
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors border ${
                        isHeal
                          ? "bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300"
                          : "bg-[#0B0C0E] hover:bg-[#1A1D24] border-[#23272F] text-zinc-200"
                      }`}
                    >
                      {isHeal ? <Heart className="w-3 h-3" /> : <Dices className="w-3 h-3 text-sky-400" />}
                      <span>{dice}{addsMod && keyMod !== 0 ? (keyMod > 0 ? `+${keyMod}` : keyMod) : ""}</span>
                    </button>
                  )}

                  {peCost > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSpendPe(feat.name, peCost)}
                      className="px-2.5 py-1.5 rounded-xl font-bold text-[11px] bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Zap className="w-3 h-3" /> Usar (-{peCost} PE)
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const fullText = getFullDescriptionByName(feat.name) || feat.description;
                if (!fullText) return null;
                const key = `mfeat-${feat.id || idx}`;
                const isLong = fullText.length > 220;
                const isOpen = !!expanded[key];
                return (
                  <div className="space-y-1">
                    <p
                      className={`text-[11px] text-zinc-300 leading-relaxed whitespace-pre-line ${
                        isLong && !isOpen ? "line-clamp-3" : ""
                      }`}
                    >
                      {fullText}
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(key)}
                        className="text-[10px] font-semibold text-rose-400 flex items-center gap-1 cursor-pointer"
                      >
                        {isOpen ? "Recolher" : "Ver descrição completa"}
                        {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>

      {talents.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
            Talentos ({talents.length})
          </span>
          <div className="space-y-1.5">
            {talents.map((tal, idx) => {
              const fullText = getFullDescriptionByName(tal.name) || tal.description;
              return (
                <div
                  key={`${tal.name}-${idx}`}
                  className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-xs text-zinc-100">{tal.name}</h4>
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

      {learnedAptitudes.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
            Aptidões Aprendidas ({learnedAptitudes.length})
          </span>
          <div className="space-y-1.5">
            {learnedAptitudes.map((apt, idx) => {
              const fullText = getFullDescriptionByName(apt.name) || apt.description;
              return (
                <div
                  key={`${apt.name}-${idx}`}
                  className="p-3 rounded-xl bg-[#14161A] border border-[#23272F] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-xs text-zinc-100">{apt.name}</h4>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-300">
                      {apt.category}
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
