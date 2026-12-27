"use client";

import { useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  FMCharacterData,
  getSoulState,
  SPEC_TABLE,
  Specialization,
} from "@/systems/feiticeiros-e-maldicoes";
import { useCampaignSync } from "@/core/sync/useCampaignSync";
import { SyncEvent } from "@/core/sync/syncTypes";
import { MobileResourceBar } from "./MobileResourceBar";
import { MobileAttributesGrid } from "./MobileAttributesGrid";
import { MobileWeaponsSection } from "./MobileWeaponsSection";
import { MobileSkillsSection } from "./MobileSkillsSection";
import { MobileSpellsSection } from "./MobileSpellsSection";
import { MobileInvocationsSection } from "./MobileInvocationsSection";
import { MobileConsumablesSection } from "./MobileConsumablesSection";
import { MobileFeaturesSection } from "./MobileFeaturesSection";
import { MobileTrainingsSection } from "./MobileTrainingsSection";
import { RestModal } from "@/systems/feiticeiros-e-maldicoes/components/RestModal";
import { Heart, Activity, Sparkles, Moon, Zap, ArrowUpCircle } from "lucide-react";

const DynamicLevelUpModal = dynamic(
  () =>
    import("@/systems/feiticeiros-e-maldicoes/components/levelup/LevelUpModal").then(
      (mod) => mod.LevelUpModal
    ),
  { ssr: false }
);

interface MobileTabFichaProps {
  campaignId: string;
  characterId: string;
  characterName: string;
  initialSheet: FMCharacterData;
}

export function MobileTabFicha({
  campaignId,
  characterId,
  characterName,
  initialSheet,
}: MobileTabFichaProps) {
  const [sheet, setSheet] = useState<FMCharacterData>(initialSheet);
  const [isRestOpen, setIsRestOpen] = useState(false);
  const [isLevelUpOpen, setIsLevelUpOpen] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const totalDV = Math.max(sheet.hitDice?.total ?? 1, sheet.level ?? 1);
  const spentDV = sheet.hitDice?.spent ?? 0;
  const availableDV = Math.max(0, totalDV - spentDV);
  const die = sheet.hitDice?.die || SPEC_TABLE[sheet.specialization as Specialization]?.hitDie || "d10";

  // Sincronização em tempo real com o PC do Mestre e o Tracker de Combate
  const handleIncomingSync = useCallback(
    (event: SyncEvent) => {
      if (event.type === "CHARACTER_UPDATE") {
        const payload = event.payload as { characterId: string; data: FMCharacterData };
        if (payload?.characterId === characterId && payload.data) {
          setSheet(payload.data);
        }
      }
    },
    [characterId]
  );

  useCampaignSync({
    campaignId,
    onEvent: handleIncomingSync,
  });

  const scheduleSave = useCallback(
    (dataToSave: FMCharacterData) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        fetch(`/api/characters/${characterId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: dataToSave }),
        }).catch((err) => console.error("Erro ao salvar ficha mobile:", err));
      }, 500);
    },
    [characterId]
  );

  const updateSheet = useCallback(
    (updater: (prev: FMCharacterData) => FMCharacterData) => {
      setSheet((prev) => {
        const next = updater(prev);
        queueMicrotask(() => scheduleSave(next));
        return next;
      });
    },
    [scheduleSave]
  );

  const isRestringido = sheet.origin === "Restringido" || sheet.specialization === "Restringido";
  const soul = getSoulState(sheet.integrity.current, sheet.integrity.max);

  const getSoulBadgeClass = () => {
    switch (soul.state) {
      case "Estável": return "bg-emerald-950/50 border-emerald-800/60 text-emerald-300";
      case "Danificado": return "bg-amber-950/50 border-amber-800/60 text-amber-300";
      case "Instável": return "bg-orange-950/50 border-orange-800/60 text-orange-300";
      case "Crítico": return "bg-rose-950/60 border-rose-800/80 text-rose-300 animate-pulse";
      default: return "bg-red-950/80 border-red-800 text-red-400";
    }
  };

  const soulPenalty = soul.state === "Danificado" ? "(-3)" : soul.state === "Instável" ? "(-6)" : soul.state === "Crítico" ? "(-8)" : "";

  return (
    <div className="space-y-4 pb-20">
      {/* 1. Barras de Recursos v2.5 */}
      <div className="space-y-2">
        <MobileResourceBar
          label="Pontos de Vida (PV)"
          current={sheet.hp.current}
          max={sheet.hp.max}
          temp={sheet.hp.temp}
          colorClass="bg-rose-950/20 border-rose-900/40 text-rose-300"
          barColor="bg-rose-500"
          icon={<Heart className="w-4 h-4 text-rose-400" />}
          onChange={(newVal) => updateSheet((prev) => ({ ...prev, hp: { ...prev.hp, current: newVal } }))}
        />

        <MobileResourceBar
          label={isRestringido ? "Estamina / Vigor" : "Energia Amaldiçoada (PE)"}
          current={sheet.energy.current}
          max={sheet.energy.max}
          temp={sheet.energy.temp}
          colorClass={isRestringido ? "bg-amber-950/20 border-amber-900/40 text-amber-300" : "bg-sky-950/20 border-sky-900/40 text-sky-300"}
          barColor={isRestringido ? "bg-amber-400" : "bg-sky-400"}
          icon={isRestringido ? <Zap className="w-4 h-4 text-amber-400" /> : <Activity className="w-4 h-4 text-sky-400" />}
          onChange={(newVal) => updateSheet((prev) => ({ ...prev, energy: { ...prev.energy, current: newVal } }))}
        />

        <MobileResourceBar
          label="Integridade da Alma"
          current={sheet.integrity.current}
          max={sheet.integrity.max}
          colorClass="bg-purple-950/20 border-purple-900/40 text-purple-300"
          barColor="bg-purple-500"
          icon={<Sparkles className="w-4 h-4 text-purple-400" />}
          badge={
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getSoulBadgeClass()}`} title={soul.description}>
              {soul.state} {soulPenalty}
            </span>
          }
          onChange={(newVal) => updateSheet((prev) => ({ ...prev, integrity: { ...prev.integrity, current: newVal } }))}
        />

        {/* Dados de Vida e Descanso */}
        <div className="p-2.5 rounded-xl bg-[#14161A] border border-[#23272F] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-950/80 border border-indigo-800/60 text-indigo-400">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
                Dados de Vida (DV)
              </span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {availableDV} / {totalDV} {die}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {sheet.level < 20 && (
              <button
                type="button"
                onClick={() => setIsLevelUpOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer flex items-center gap-1 transition-colors"
              >
                <ArrowUpCircle className="w-3.5 h-3.5" /> Subir Nível
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsRestOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-[#1A1D24] hover:bg-[#23272F] border border-[#23272F] text-zinc-200 font-bold text-xs cursor-pointer flex items-center gap-1 transition-colors"
            >
              <Moon className="w-3.5 h-3.5" /> Descanso
            </button>
          </div>
        </div>
      </div>

      {/* 2. Estatísticas e Atributos v2.5 */}
      <MobileAttributesGrid
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      {/* 3. Armas & Ataques v2.5 */}
      <MobileWeaponsSection
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      {/* 4. Feitiços & Técnicas (Gasto de PE Interativo) */}
      <MobileSpellsSection
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
        onUpdateSheet={updateSheet}
      />

      {/* 4.5. Invocações, Shikigamis & Maldições */}
      <MobileInvocationsSection
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
        onUpdateSheet={updateSheet}
      />

      {/* 4.6. Consumíveis Rápidos */}
      <MobileConsumablesSection
        sheet={sheet}
        onUpdateSheet={updateSheet}
      />

      {/* 4.7. Habilidades & Talentos */}
      <MobileFeaturesSection
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
        onUpdateSheet={updateSheet}
      />

      {/* 4.8. Treinamentos */}
      <MobileTrainingsSection sheet={sheet} />

      {/* 5. Perícias e TRs Treinados (Toque para Rolar) */}
      <MobileSkillsSection
        sheet={sheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      <RestModal
        isOpen={isRestOpen}
        onClose={() => setIsRestOpen(false)}
        data={sheet}
        onChange={updateSheet}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      {isLevelUpOpen && (
        <DynamicLevelUpModal
          isOpen={isLevelUpOpen}
          onClose={() => setIsLevelUpOpen(false)}
          characterId={characterId}
          characterName={characterName}
          data={sheet}
          onApplied={(updated) => setSheet(updated)}
        />
      )}
    </div>
  );
}
