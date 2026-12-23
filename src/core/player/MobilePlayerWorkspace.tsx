"use client";

import { useState } from "react";
import { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { MobilePlayerHeader } from "./MobilePlayerHeader";
import { MobileBottomNav, MobileTab } from "./MobileBottomNav";
import { MobileTabFicha } from "./MobileTabFicha";
import { MobileTabDados } from "./MobileTabDados";
import { MobileTabCombate } from "./MobileTabCombate";
import { MobileTabMapa } from "./MobileTabMapa";
import { MobileTabGuia } from "./MobileTabGuia";

interface MobilePlayerWorkspaceProps {
  campaignId: string;
  characterId: string;
  characterName: string;
  initialAvatarUrl?: string | null;
  initialSheet: FMCharacterData;
}

export function MobilePlayerWorkspace({
  campaignId,
  characterId,
  characterName,
  initialAvatarUrl = null,
  initialSheet,
}: MobilePlayerWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<MobileTab>("ficha");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);

  async function handleAvatarChange(nextUrl: string | null) {
    setAvatarUrl(nextUrl);
    try {
      await fetch(`/api/characters/${characterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: nextUrl, data: initialSheet }),
      });
    } catch (err) {
      console.warn("Erro ao salvar avatar mobile:", err);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-zinc-100 flex flex-col max-w-lg mx-auto relative">
      <MobilePlayerHeader
        campaignId={campaignId}
        characterName={characterName}
        avatarUrl={avatarUrl}
        onAvatarChange={handleAvatarChange}
        sheet={initialSheet}
      />

      <main className={`flex-1 ${activeTab === "mapa" ? "p-2 pb-14 overflow-hidden flex flex-col" : "p-4 pb-24"}`}>
        {activeTab === "ficha" && (
          <MobileTabFicha
            campaignId={campaignId}
            characterId={characterId}
            characterName={characterName}
            initialSheet={initialSheet}
          />
        )}

        {activeTab === "dados" && (
          <MobileTabDados
            campaignId={campaignId}
            characterId={characterId}
            characterName={characterName}
          />
        )}

        {activeTab === "combate" && (
          <MobileTabCombate
            campaignId={campaignId}
            characterId={characterId}
            characterName={characterName}
          />
        )}

        {activeTab === "mapa" && (
          <MobileTabMapa
            campaignId={campaignId}
            characterId={characterId}
            characterName={characterName}
          />
        )}

        {activeTab === "guia" && <MobileTabGuia />}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}
