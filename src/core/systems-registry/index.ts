"use client";

import { feiticeirosPlugin } from "@/systems/feiticeiros-e-maldicoes/plugin";
// Exemplo para ativar um novo sistema baseado no template:
// import { templatePlugin } from "@/systems/_template/plugin";
import type { SystemPlugin } from "./types";

export * from "./types";
export { DEFAULT_SYSTEM_ID } from "./server";

export const SYSTEM_REGISTRY: Record<string, SystemPlugin> = {
  [feiticeirosPlugin.meta.id]: feiticeirosPlugin,
  // [templatePlugin.meta.id]: templatePlugin,
};

export function getSystem(systemId?: string | null): SystemPlugin {
  if (systemId && SYSTEM_REGISTRY[systemId]) {
    return SYSTEM_REGISTRY[systemId];
  }
  return SYSTEM_REGISTRY["feiticeiros-e-maldicoes"];
}

export function listSystems(): SystemPlugin[] {
  return Object.values(SYSTEM_REGISTRY);
}
