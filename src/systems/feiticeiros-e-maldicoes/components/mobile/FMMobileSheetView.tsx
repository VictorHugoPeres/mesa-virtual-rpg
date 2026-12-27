"use client";

import type { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { MobileTabFicha } from "./MobileTabFicha";

interface FMMobileSheetViewProps {
  campaignId: string;
  characterId: string;
  characterName: string;
  initialSheet: FMCharacterData;
}

export function FMMobileSheetView(props: FMMobileSheetViewProps) {
  return <MobileTabFicha {...props} />;
}
