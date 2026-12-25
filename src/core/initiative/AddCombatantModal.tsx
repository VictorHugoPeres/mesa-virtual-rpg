"use client";

import { useState } from "react";
import { X, User, Skull, Plus, Sparkles } from "lucide-react";
import { Portal } from "@/core/ui";
import { CombatParticipant } from "./initiativeTypes";
import { getSystem } from "@/core/systems-registry";
import { CustomCombatantTab } from "./CustomCombatantTab";
import { generateId } from "@/lib/id";

interface CampaignCharItem {
  id: string;
  name: string;
  type: string;
  data: string;
}

interface AddCombatantModalProps {
  isOpen: boolean;
  onClose: () => void;
  characters: CampaignCharItem[];
  existingParticipants: CombatParticipant[];
  onAddParticipant: (participant: CombatParticipant) => void;
  systemId?: string;
}

export function AddCombatantModal({
  isOpen,
  onClose,
  characters,
  existingParticipants,
  onAddParticipant,
  systemId,
}: AddCombatantModalProps) {
  const [tab, setTab] = useState<"pcs" | "threats" | "custom">("pcs");
  const system = getSystem(systemId);

  if (!isOpen) return null;

  const pcs = characters.filter((c) => c.type === "PC" || c.type === "NPC");
  const threats = characters.filter((c) => c.type === "THREAT");

  function getGenId() {
    return generateId("combatant");
  }

  function handleAddPC(char: CampaignCharItem) {
    let hp = 20;
    let def = 10;
    let initBonus = 0;
    let maxPe: number | undefined = undefined;

    try {
      const parsed = system.adapters.parseCharacter(char.data);
      const stats = system.adapters.extractCombatStats(parsed);
      hp = stats.maxHp || 20;
      def = stats.defense || 10;
      initBonus = stats.initiativeBonus || 0;
      maxPe = stats.maxEnergy;
    } catch {}

    const participant: CombatParticipant = {
      id: getGenId(),
      name: char.name,
      type: (char.type as "PC" | "NPC") || "PC",
      characterId: char.id,
      initiative: 0,
      initiativeBonus: initBonus,
      maxHp: hp,
      currentHp: hp,
      maxEnergy: maxPe,
      currentEnergy: maxPe,
      defense: def,
      conditions: [],
      isVisible: true,
    };

    onAddParticipant(participant);
  }

  function handleCloneThreat(char: CampaignCharItem) {
    let hp = 30;
    let def = 12;
    let initBonus = 0;
    let maxPe: number | undefined = undefined;

    try {
      const parsed = system.adapters.parseCharacter(char.data);
      const stats = system.adapters.extractCombatStats(parsed);
      hp = stats.maxHp || 30;
      def = stats.defense || 12;
      initBonus = stats.initiativeBonus || 0;
      maxPe = stats.maxEnergy;
    } catch {}

    const existingCount = existingParticipants.filter(
      (p) => p.characterId === char.id || p.name.startsWith(char.name)
    ).length;

    const cloneName = existingCount === 0 ? `${char.name} #1` : `${char.name} #${existingCount + 1}`;

    const participant: CombatParticipant = {
      id: getGenId(),
      name: cloneName,
      type: "THREAT",
      characterId: char.id,
      initiative: 0,
      initiativeBonus: initBonus,
      maxHp: hp,
      currentHp: hp,
      maxEnergy: maxPe,
      currentEnergy: maxPe,
      defense: def,
      conditions: [],
      isVisible: true,
    };

    onAddParticipant(participant);
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Topo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#23272F] bg-[#0B0C0E]">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-rose-400" /> Adicionar Combatente
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas */}
        <div className="flex border-b border-[#23272F] bg-[#0B0C0E]/60 text-xs">
          <button
            type="button"
            onClick={() => setTab("pcs")}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "pcs"
                ? "border-rose-500/60 text-white bg-white/[0.05]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <User className={`w-3.5 h-3.5 ${tab === "pcs" ? "text-sky-400" : "text-zinc-400"}`} /> Personagens ({pcs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("threats")}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "threats"
                ? "border-rose-500/60 text-white bg-white/[0.05]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Skull className={`w-3.5 h-3.5 ${tab === "threats" ? "text-rose-400" : "text-zinc-400"}`} /> Ameaças ({threats.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("custom")}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "custom"
                ? "border-rose-500/60 text-white bg-white/[0.05]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${tab === "custom" ? "text-amber-400" : "text-zinc-400"}`} /> Rápido / Custom
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {tab === "pcs" && (
            <div className="space-y-2">
              {pcs.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-6">
                  Nenhum personagem jogador cadastrado na campanha.
                </p>
              ) : (
                pcs.map((char) => {
                  const isAlreadyIn = existingParticipants.some((p) => p.characterId === char.id);
                  let hp = 10;
                  let def = 10;
                  let initBonus = 0;
                  try {
                    const parsed = system.adapters.parseCharacter(char.data);
                    const stats = system.adapters.extractCombatStats(parsed);
                    hp = stats.maxHp;
                    def = stats.defense;
                    initBonus = stats.initiativeBonus;
                  } catch {}

                  return (
                    <div
                      key={char.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-default)]"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{char.name}</p>
                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-3 mt-0.5">
                          <span>PV: {hp}</span>
                          <span>Defesa: {def}</span>
                          <span>Inic: {initBonus >= 0 ? `+${initBonus}` : initBonus}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddPC(char)}
                        disabled={isAlreadyIn}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600/30 text-blue-300 border border-blue-500/40 hover:bg-blue-600/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                      >
                        {isAlreadyIn ? "No Combate" : "+ Adicionar"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "threats" && (
            <div className="space-y-2">
              {threats.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-6">
                  Nenhuma ameaça cadastrada. Use o Bestiário para criar ameaças.
                </p>
              ) : (
                threats.map((threat) => {
                  let hp = 10;
                  let def = 10;
                  let grade = "Ameaça";
                  try {
                    const parsed = system.adapters.parseCharacter(threat.data);
                    const stats = system.adapters.extractCombatStats(parsed);
                    const summary = system.adapters.extractCardSummary?.(parsed);
                    hp = stats.maxHp;
                    def = stats.defense;
                    grade = summary?.grade || "Ameaça";
                  } catch {}

                  return (
                    <div
                      key={threat.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)] border border-red-950/60 hover:border-red-900/80 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-950 text-red-400 border border-red-800/60">
                            {grade}
                          </span>
                          <p className="text-sm font-bold text-white">{threat.name}</p>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-3 mt-1">
                          <span>PV: {hp}</span>
                          <span>Defesa: {def}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCloneThreat(threat)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600/30 text-red-300 border border-red-500/40 hover:bg-red-600/50 cursor-pointer"
                      >
                        + Clonar (#)
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "custom" && (
            <CustomCombatantTab
              onAddParticipant={onAddParticipant}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>
    </Portal>
  );
}
