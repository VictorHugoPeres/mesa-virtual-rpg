import type { ComponentType } from "react";
import type { HealthStatus } from "@/core/sync/syncTypes";
import type { CompendiumEntry } from "@/core/compendium/compendiumData";

export type SystemDiceMode = "d20_modifier" | "dice_pool" | "custom";

export interface SystemResourceMeta {
  key: string;
  label: string;
  shortLabel: string;
  color: string;
}

export interface SystemConditionMeta {
  name: string;
  color?: string;
}

export interface SystemCardResource {
  label: string;
  current: number;
  max: number;
  temp?: number;
  colorClass?: string;
}

export interface SystemCardSummary {
  subtitle: string;
  grade?: string;
  level?: number;
  defense?: number;
  resources: SystemCardResource[];
  attributes?: { key: string; value: number; mod?: number }[];
}

export interface CombatSnapshot {
  maxHp: number;
  currentHp: number;
  tempHp: number;
  maxEnergy?: number;
  currentEnergy?: number;
  defense: number;
  initiativeBonus: number;
}

export interface CombatDelta {
  currentHp?: number;
  tempHp?: number;
  currentEnergy?: number;
}

export interface InvocationDelta {
  invocationId: string;
  hpCurrent?: number;
  isActive?: boolean;
  status?: "DISMISSED" | "ACTIVE" | "EXORCISED";
  freeReturn?: boolean;
  returnsAtHalf?: boolean;
}

export interface SystemMeta {
  id: string;
  name: string;
  shortName: string;
  version: string;
  description: string;
  primaryResource: SystemResourceMeta;
  extraResources?: SystemResourceMeta[];
  diceMode: SystemDiceMode;
  conditions: readonly (string | SystemConditionMeta)[];
  defaultGrades?: readonly string[];
  accentClass?: string;
}

export interface SystemAdapters<TData = any> {
  createDefaultCharacter: (
    name: string,
    type: "PC" | "NPC" | "THREAT",
    opts?: Record<string, unknown>
  ) => TData;
  parseCharacter: (raw: unknown) => TData;
  extractCombatStats: (data: TData) => CombatSnapshot;
  applyCombatDelta: (data: TData, delta: CombatDelta) => boolean;
  getHealthStatus: (currentHp: number, maxHp: number) => HealthStatus;
  extractCardSummary?: (data: TData) => SystemCardSummary;
  getCharacterSubtitle?: (data: TData) => string;
  getCompendiumEntries?: () => CompendiumEntry[];
  // Hooks opcionais para sistemas com Invocações / Shikigamis / Pets
  applyInvocationDelta?: (data: TData, delta: InvocationDelta) => boolean;
  getInvocationSnapshot?: (
    data: TData,
    invocationId: string
  ) => {
    id: string;
    name: string;
    hpCurrent: number;
    hpMax: number;
    defense?: number;
    isActive?: boolean;
    status?: "DISMISSED" | "ACTIVE" | "EXORCISED";
    freeReturn?: boolean;
    returnsAtHalf?: boolean;
  } | null;
}

export interface SystemSheetProps<TData = any> {
  characterId: string;
  campaignId: string;
  initialName: string;
  initialType: string;
  initialAvatarUrl?: string | null;
  initialDataRaw: string;
  initialData?: TData;
}

export interface SystemPrintableProps<TData = any> {
  name: string;
  type: string;
  avatarUrl?: string | null;
  data: TData;
}

export interface SystemServerPlugin<TData = any> {
  meta: SystemMeta;
  adapters: SystemAdapters<TData>;
}

export interface SystemComponents<TData = any> {
  SheetView: ComponentType<SystemSheetProps<TData>>;
  PrintableSheet?: ComponentType<SystemPrintableProps<TData>>;
  CharacterWizard?: ComponentType<any>;
  BestiaryDrawer?: ComponentType<any>;
  ThreatCombatDrawer?: ComponentType<any>;
  QuickCharacterForm?: ComponentType<any>;
  MobileSheetView?: ComponentType<any>;
}

export interface SystemPlugin<TData = any> extends SystemServerPlugin<TData> {
  components: SystemComponents<TData>;
}
