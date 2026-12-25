"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface CompendiumContextValue {
  isCompendiumOpen: boolean;
  systemId: string | null;
  setSystemId: (id: string | null) => void;
  openCompendium: (systemId?: string) => void;
  closeCompendium: () => void;
  toggleCompendium: () => void;
}

const CompendiumContext = createContext<CompendiumContextValue | null>(null);

export function CompendiumProvider({ children }: { children: ReactNode }) {
  const [isCompendiumOpen, setIsCompendiumOpen] = useState(false);
  const [systemId, setSystemId] = useState<string | null>(null);

  return (
    <CompendiumContext.Provider
      value={{
        isCompendiumOpen,
        systemId,
        setSystemId,
        openCompendium: (id?: string) => {
          if (id) setSystemId(id);
          setIsCompendiumOpen(true);
        },
        closeCompendium: () => setIsCompendiumOpen(false),
        toggleCompendium: () => setIsCompendiumOpen((prev) => !prev),
      }}
    >
      {children}
    </CompendiumContext.Provider>
  );
}

export function useCompendium() {
  const ctx = useContext(CompendiumContext);
  if (!ctx) {
    throw new Error("useCompendium deve ser usado dentro de um CompendiumProvider");
  }
  return ctx;
}
