"use client";

import { useState, useEffect } from "react";
import { getSystem } from "@/core/systems-registry";
import { useRouter } from "next/navigation";

interface CharacterSummary {
  id: string;
  name: string;
  type: string;
  data: string;
}

interface MasterBestiaryWrapperProps {
  campaignId: string;
  systemId?: string;
  characters: CharacterSummary[];
}

export function MasterBestiaryWrapper({
  campaignId,
  systemId,
  characters,
}: MasterBestiaryWrapperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const BestiaryDrawer = getSystem(systemId).components.BestiaryDrawer;

  useEffect(() => {
    function handleOpen() {
      setIsOpen(true);
    }
    window.addEventListener("open-bestiary", handleOpen);
    return () => window.removeEventListener("open-bestiary", handleOpen);
  }, []);

  if (!BestiaryDrawer) return null;

  return (
    <BestiaryDrawer
      campaignId={campaignId}
      characters={characters}
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      onReloadCampaign={() => router.refresh()}
    />
  );
}
