"use client";

import type { SystemPlugin } from "@/core/systems-registry/types";
import { feiticeirosServerPlugin } from "./plugin.server";
import type { FMCharacterData } from "./schemas";
import { SheetView } from "./components/SheetView";
import { PrintableSheet } from "./components/print/PrintableSheet";
import { CharacterWizardModal } from "./components/wizard/CharacterWizardModal";
import { BestiaryDrawer } from "./components/bestiary/BestiaryDrawer";
import { FMMobileSheetView } from "./components/mobile/FMMobileSheetView";

export const feiticeirosPlugin: SystemPlugin<FMCharacterData> = {
  ...feiticeirosServerPlugin,
  components: {
    SheetView,
    PrintableSheet,
    CharacterWizard: CharacterWizardModal,
    BestiaryDrawer,
    MobileSheetView: FMMobileSheetView,
  },
};
