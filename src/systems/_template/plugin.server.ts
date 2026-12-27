import type { SystemServerPlugin } from "@/core/systems-registry/types";
import { getHealthStatus } from "@/core/initiative/initiativeTypes";
import {
  type TemplateCharacterData,
  createDefaultTemplateCharacter,
  parseTemplateCharacter,
} from "./types";

function getMod(val: number) {
  return Math.floor((val - 10) / 2);
}

export const templateServerPlugin: SystemServerPlugin<TemplateCharacterData> = {
  meta: {
    id: "meu-sistema-template",
    name: "Sistema Exemplo (Template)",
    shortName: "TEMPLATE v1.0",
    version: "1.0",
    description: "Esqueleto mínimo para criar novos sistemas de RPG plugáveis no D20.",
    primaryResource: {
      key: "resource",
      label: "Pontos de Energia / Mana (PM)",
      shortLabel: "PM",
      color: "sky",
    },
    diceMode: "d20_modifier",
    conditions: [
      { name: "Caído", color: "#b45309" },
      { name: "Atordoado", color: "#84cc16" },
      { name: "Amedrontado", color: "#dc2626" },
      { name: "Envenenado", color: "#10b981" },
    ],
    defaultGrades: ["Iniciante", "Veterano", "Lendário"],
    accentClass: "rose",
  },

  adapters: {
    createDefaultCharacter(name, type) {
      return createDefaultTemplateCharacter(name, type);
    },

    parseCharacter(raw) {
      return parseTemplateCharacter(raw);
    },

    extractCombatStats(data) {
      return {
        maxHp: data.hp.max,
        currentHp: data.hp.current,
        tempHp: data.hp.temp,
        maxEnergy: data.resource.max,
        currentEnergy: data.resource.current,
        defense: data.defense,
        initiativeBonus: data.initiativeBonus,
      };
    },

    applyCombatDelta(data, delta) {
      let changed = false;
      if (delta.currentHp !== undefined && data.hp.current !== delta.currentHp) {
        data.hp.current = delta.currentHp;
        changed = true;
      }
      if (delta.tempHp !== undefined && data.hp.temp !== delta.tempHp) {
        data.hp.temp = delta.tempHp;
        changed = true;
      }
      if (delta.currentEnergy !== undefined && data.resource.current !== delta.currentEnergy) {
        data.resource.current = delta.currentEnergy;
        changed = true;
      }
      return changed;
    },

    getHealthStatus(currentHp, maxHp) {
      return getHealthStatus(currentHp, maxHp);
    },

    getCharacterSubtitle(data) {
      return `${data.role} · Nv. ${data.level}`;
    },

    extractCardSummary(data) {
      return {
        subtitle: `${data.role} · Nv. ${data.level}`,
        level: data.level,
        defense: data.defense,
        resources: [
          {
            label: "PV",
            current: data.hp.current,
            max: data.hp.max,
            temp: data.hp.temp,
            colorClass: "rose",
          },
          {
            label: "PM",
            current: data.resource.current,
            max: data.resource.max,
            temp: data.resource.temp,
            colorClass: "sky",
          },
        ],
        attributes: Object.entries(data.attributes).map(([key, value]) => ({
          key,
          value,
          mod: getMod(value),
        })),
      };
    },

    getCompendiumEntries() {
      return [];
    },
  },
};
