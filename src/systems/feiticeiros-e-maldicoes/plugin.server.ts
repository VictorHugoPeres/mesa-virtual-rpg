import type { SystemServerPlugin } from "@/core/systems-registry/types";
import { CONDITION_LIST, getHealthStatus } from "@/core/initiative/initiativeTypes";
import { COMPENDIUM_ENTRIES } from "@/core/compendium/compendiumData";
import {
  ATTRIBUTE_KEYS,
  type Origin,
  type Specialization,
} from "./constants";
import { createDefaultCharacter, parseCharacterData, type FMCharacterData } from "./types";
import { calcDefense, calcInitiative, getModifier } from "./formulas";

export const feiticeirosServerPlugin: SystemServerPlugin<FMCharacterData> = {
  meta: {
    id: "feiticeiros-e-maldicoes",
    name: "Feiticeiros e Maldições",
    shortName: "F&M v2.5",
    version: "2.5",
    description: "Sistema de RPG de ação sobrenatural inspirado em Jujutsu Kaisen (Livro de Regras v2.5).",
    primaryResource: {
      key: "energy",
      label: "Energia Amaldiçoada (PE)",
      shortLabel: "PE",
      color: "sky",
    },
    extraResources: [
      {
        key: "integrity",
        label: "Integridade da Alma",
        shortLabel: "ALMA",
        color: "violet",
      },
    ],
    diceMode: "d20_modifier",
    conditions: CONDITION_LIST,
    defaultGrades: ["4° Grau", "3° Grau", "2° Grau", "1° Grau", "Grau Especial"],
    accentClass: "rose",
  },

  adapters: {
    createDefaultCharacter(name, type, opts) {
      const specialization = (opts?.specialization as Specialization) || "Lutador";
      const origin = (opts?.origin as Origin) || "Inato";
      const safeType = type === "THREAT" ? "NPC" : type;
      return createDefaultCharacter(name, safeType, specialization, origin);
    },

    parseCharacter(raw) {
      return parseCharacterData(typeof raw === "string" ? raw : JSON.stringify(raw ?? {}));
    },

    extractCombatStats(data) {
      return {
        maxHp: data.hp?.max ?? 10,
        currentHp: data.hp?.current ?? 10,
        tempHp: data.hp?.temp ?? 0,
        maxEnergy: data.energy?.max ?? 0,
        currentEnergy: data.energy?.current ?? 0,
        defense: calcDefense(data),
        initiativeBonus: calcInitiative(data),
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
      if (delta.currentEnergy !== undefined && data.energy.current !== delta.currentEnergy) {
        data.energy.current = delta.currentEnergy;
        changed = true;
      }
      return changed;
    },

    getHealthStatus(currentHp, maxHp) {
      return getHealthStatus(currentHp, maxHp);
    },

    getCharacterSubtitle(data) {
      const origin = data.clan ? `${data.origin} (${data.clan})` : data.origin;
      return `${origin} · ${data.specialization} · Nv. ${data.level}`;
    },

    extractCardSummary(data) {
      const isRestricted = data.origin === "Restringido" || data.specialization === "Restringido";
      const origin = data.clan ? `${data.origin} (${data.clan})` : data.origin;
      return {
        subtitle: `${origin} · ${data.specialization} · Nv. ${data.level}`,
        grade: data.grade,
        level: data.level,
        defense: calcDefense(data),
        resources: [
          {
            label: "PV",
            current: data.hp.current,
            max: data.hp.max,
            temp: data.hp.temp,
            colorClass: "rose",
          },
          {
            label: isRestricted ? "EST" : "PE",
            current: data.energy.current,
            max: data.energy.max,
            temp: data.energy.temp,
            colorClass: "sky",
          },
        ],
        attributes: ATTRIBUTE_KEYS.map((key) => ({
          key: key === "DEX" ? "DES" : key,
          value: data.attributes[key] ?? 10,
          mod: getModifier(data.attributes[key] ?? 10),
        })),
      };
    },

    getCompendiumEntries() {
      return COMPENDIUM_ENTRIES;
    },

    applyInvocationDelta(data, delta) {
      const inv = data.invocations?.find((i) => i.id === delta.invocationId);
      if (!inv) return false;
      let changed = false;
      if (delta.hpCurrent !== undefined && inv.hpCurrent !== delta.hpCurrent) {
        inv.hpCurrent = delta.hpCurrent;
        changed = true;
      }
      if (delta.isActive !== undefined && inv.isActive !== delta.isActive) {
        inv.isActive = delta.isActive;
        changed = true;
      }
      if (delta.status !== undefined && inv.status !== delta.status) {
        inv.status = delta.status;
        changed = true;
      }
      if (delta.freeReturn !== undefined && inv.freeReturn !== delta.freeReturn) {
        inv.freeReturn = delta.freeReturn;
        changed = true;
      }
      if (delta.returnsAtHalf !== undefined && inv.returnsAtHalf !== delta.returnsAtHalf) {
        inv.returnsAtHalf = delta.returnsAtHalf;
        changed = true;
      }
      return changed;
    },

    getInvocationSnapshot(data, invocationId) {
      const inv = data.invocations?.find((i) => i.id === invocationId);
      if (!inv) return null;
      return {
        id: inv.id,
        name: inv.name,
        hpCurrent: inv.hpCurrent,
        hpMax: inv.hpMax,
        defense: inv.ca,
        isActive: inv.isActive,
        status: inv.status,
        freeReturn: inv.freeReturn,
        returnsAtHalf: inv.returnsAtHalf,
      };
    },
  },
};
