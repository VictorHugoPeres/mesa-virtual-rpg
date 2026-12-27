"use client";

import type { SystemPlugin } from "@/core/systems-registry/types";
import { templateServerPlugin } from "./plugin.server";
import type { TemplateCharacterData } from "./types";
import { TemplateSheetView } from "./components/TemplateSheetView";
import { TemplateMobileSheetView } from "./components/TemplateMobileSheetView";

export const templatePlugin: SystemPlugin<TemplateCharacterData> = {
  ...templateServerPlugin,
  components: {
    SheetView: TemplateSheetView,
    MobileSheetView: TemplateMobileSheetView,
  },
};
