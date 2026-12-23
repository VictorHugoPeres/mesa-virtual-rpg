"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  FMCharacterData,
  parseCharacterData,
} from "@/systems/feiticeiros-e-maldicoes";
import { useCampaignSync } from "@/core/sync/useCampaignSync";
import { TabPersonal } from "./tabs/TabPersonal";
import { TabCursedProfile } from "./tabs/TabCursedProfile";
import { TabInventory } from "./tabs/TabInventory";
import { TabInvocations } from "./tabs/TabInvocations";
import { TabTraining } from "./tabs/TabTraining";
import { SheetHeader } from "./SheetHeader";
import { PrintableSheet } from "./print/PrintableSheet";
import {
  User,
  Sparkles,
  Package,
  Ghost,
  Dumbbell,
} from "lucide-react";

interface SheetViewProps {
  characterId: string;
  campaignId: string;
  initialName: string;
  initialType: string;
  initialAvatarUrl?: string | null;
  initialDataRaw: string;
}

type TabKey = "personal" | "cursed" | "inventory" | "invocations" | "training";

export function SheetView({
  characterId,
  campaignId,
  initialName,
  initialType,
  initialAvatarUrl = null,
  initialDataRaw,
}: SheetViewProps) {
  const [name, setName] = useState(initialName);
  const [type, setType] = useState(initialType);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [data, setData] = useState<FMCharacterData>(() =>
    parseCharacterData(initialDataRaw)
  );

  const [activeTab, setActiveTab] = useState<TabKey>("personal");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">(
    "saved"
  );

  // Debounced auto-save
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isFirstRender = useRef(true);
  const isIncomingSyncRef = useRef(false);

  // Sincronização em tempo real (atualizações vindas do combate ou celular)
  useCampaignSync({
    campaignId,
    onEvent: (event) => {
      if (event.type === "CHARACTER_UPDATE") {
        const payload = event.payload as { characterId: string; name?: string; data: FMCharacterData };
        if (payload?.characterId === characterId && payload.data) {
          isIncomingSyncRef.current = true;
          if (payload.name) setName(payload.name);
          setData(payload.data);
        }
      }
    },
  });

  const saveToDatabase = useCallback(
    async (charName: string, charType: string, charAvatarUrl: string | null, charData: FMCharacterData) => {
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/characters/${characterId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: charName,
            type: charType,
            avatarUrl: charAvatarUrl,
            data: charData,
          }),
        });

        if (!res.ok) throw new Error("Falha ao salvar");
        setSaveStatus("saved");
      } catch (err) {
        console.error("Erro ao salvar:", err);
        setSaveStatus("error");
      }
    },
    [characterId]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (isIncomingSyncRef.current) {
      isIncomingSyncRef.current = false;
      return;
    }

    setSaveStatus("saving");
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      saveToDatabase(name, type, avatarUrl, data);
    }, 700);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [name, type, avatarUrl, data, saveToDatabase]);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: "personal",
      label: "Ficha Pessoal",
      icon: <User className="w-4 h-4" />,
    },
    {
      key: "cursed",
      label: "Perfil Amaldiçoado",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      key: "inventory",
      label: "Inventário & Aspectos",
      icon: <Package className="w-4 h-4" />,
    },
    {
      key: "invocations",
      label: `Invocações (${data.invocations?.length || 0})`,
      icon: <Ghost className="w-4 h-4" />,
    },
    {
      key: "training",
      label: "Treinamentos",
      icon: <Dumbbell className="w-4 h-4" />,
    },
  ];

  return (
    <>
      <div className="print:hidden min-h-screen p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
        {/* Barra Superior Modular */}
        <SheetHeader
          name={name}
          setName={setName}
          type={type}
          avatarUrl={avatarUrl}
          onAvatarChange={setAvatarUrl}
          campaignId={campaignId}
          characterId={characterId}
          data={data}
          saveStatus={saveStatus}
          onManualSave={() => saveToDatabase(name, type, avatarUrl, data)}
          onUpdateSheet={setData}
        />

      {/* Navegação entre as 5 Abas */}
      <div className="flex overflow-x-auto gap-1 border-b border-[#23272F] pb-px">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all cursor-pointer whitespace-nowrap border-b-2 ${
                isActive
                  ? "bg-white/[0.05] border-rose-500/60 text-white shadow-xs"
                  : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
              }`}
            >
              <span className={isActive ? "text-rose-400" : "text-zinc-400"}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Conteúdo da Aba Ativa */}
      <div>
        {activeTab === "personal" && (
          <TabPersonal
            data={data}
            onChange={setData}
            characterName={name}
            characterId={characterId}
            campaignId={campaignId}
          />
        )}
        {activeTab === "cursed" && (
          <TabCursedProfile
            data={data}
            onChange={setData}
            characterName={name}
            characterId={characterId}
            campaignId={campaignId}
          />
        )}
        {activeTab === "inventory" && (
          <TabInventory data={data} onChange={setData} />
        )}
        {activeTab === "invocations" && (
          <TabInvocations
            data={data}
            onChange={setData}
            characterName={name}
            characterId={characterId}
            campaignId={campaignId}
          />
        )}
        {activeTab === "training" && (
          <TabTraining data={data} onChange={setData} />
        )}
      </div>
      </div>

      <PrintableSheet name={name} type={type} avatarUrl={avatarUrl} data={data} />
    </>
  );
}
