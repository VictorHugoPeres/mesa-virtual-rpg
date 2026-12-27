import { feiticeirosServerPlugin } from "@/systems/feiticeiros-e-maldicoes/plugin.server";
// Exemplo para ativar um novo sistema baseado no template:
// import { templateServerPlugin } from "@/systems/_template/plugin.server";
import type { SystemServerPlugin } from "./types";

export const DEFAULT_SYSTEM_ID = "feiticeiros-e-maldicoes";

export const SYSTEM_SERVER_REGISTRY: Record<string, SystemServerPlugin> = {
  [feiticeirosServerPlugin.meta.id]: feiticeirosServerPlugin,
  // [templateServerPlugin.meta.id]: templateServerPlugin,
};

export function getServerSystem(systemId?: string | null): SystemServerPlugin {
  if (systemId && SYSTEM_SERVER_REGISTRY[systemId]) {
    return SYSTEM_SERVER_REGISTRY[systemId];
  }
  return SYSTEM_SERVER_REGISTRY[DEFAULT_SYSTEM_ID];
}

export function listServerSystems(): SystemServerPlugin[] {
  return Object.values(SYSTEM_SERVER_REGISTRY);
}

export function getSystemDisplayName(systemId?: string | null): string {
  return getServerSystem(systemId).meta.name;
}
