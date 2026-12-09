"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export type RollKind = "check" | "attack" | "damage" | "heal";

export interface RollRequest {
  label: string;
  modifier: number;
  defaultDice?: string; // Ex: "1d20", "1d8", "2d6"
  roller: string; // Nome do personagem ou Mestre
  characterId?: string;
  campaignId?: string;
  linkedDamage?: string; // Ex: "1d8 cortante" para rolar dano após acertar
  /** Tipo explícito da rolagem. Se omitido, é deduzido pelo rótulo/fórmula. */
  kind?: RollKind;
  /** Margem de crítico da arma (ex: "19-20" ou 18). Padrão: 20. */
  critical?: string | number;
  /** Cura concedida como PV temporário (sem Energia Reversa). */
  healAsTemp?: boolean;
}

/** Deduz o tipo de rolagem quando a origem não o informou. */
export function inferRollKind(req: RollRequest | null): RollKind {
  if (req?.kind) return req.kind;
  const label = (req?.label || "").toLowerCase();
  if (label.includes("dano")) return "damage";
  if (label.includes("cura")) return "heal";
  if (label.includes("ataque") || label.includes("acerto")) return "attack";
  const dice = (req?.defaultDice || "1d20").toLowerCase();
  return dice.includes("d20") ? "check" : "damage";
}

interface DiceContextValue {
  isModalOpen: boolean;
  isHistoryOpen: boolean;
  activeRequest: RollRequest | null;
  historyVersion: number;
  openRoller: (req: RollRequest) => void;
  closeRoller: () => void;
  openHistory: () => void;
  closeHistory: () => void;
  notifyRollSaved: () => void;
}

const DiceContext = createContext<DiceContextValue | null>(null);

export function DiceProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeRequest, setActiveRequest] = useState<RollRequest | null>(null);
  const [historyVersion, setHistoryVersion] = useState(0);

  function openRoller(req: RollRequest) {
    setActiveRequest(req);
    setIsModalOpen(true);
  }

  function closeRoller() {
    setIsModalOpen(false);
  }

  function openHistory() {
    setIsHistoryOpen(true);
  }

  function closeHistory() {
    setIsHistoryOpen(false);
  }

  function notifyRollSaved() {
    setHistoryVersion((v) => v + 1);
  }

  return (
    <DiceContext.Provider
      value={{
        isModalOpen,
        isHistoryOpen,
        activeRequest,
        historyVersion,
        openRoller,
        closeRoller,
        openHistory,
        closeHistory,
        notifyRollSaved,
      }}
    >
      {children}
    </DiceContext.Provider>
  );
}

export function useDice() {
  const ctx = useContext(DiceContext);
  if (!ctx) {
    throw new Error("useDice deve ser usado dentro de um DiceProvider");
  }
  return ctx;
}
