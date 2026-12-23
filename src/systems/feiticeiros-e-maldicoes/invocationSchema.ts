import { z } from "zod";
import { ATTRIBUTE_KEYS } from "./constants";

export const InvocationActionSchema = z.object({
  id: z.string(),
  name: z.string().default("Nova Ação"),
  actionType: z.enum(["simples", "complexa", "reacao"]).default("complexa"),
  category: z.enum(["ataque", "cura", "auxilio"]).default("ataque"),
  resolution: z.enum(["jogada", "tr"]).default("jogada"),
  targeting: z.enum(["unico", "multiplo", "area"]).default("unico"),
  melee: z.boolean().default(true),
  attribute: z.string().default("FOR"),
  saveName: z.string().default("Reflexos"),
  damageType: z.string().default("Impacto"),
  peCost: z.number().min(0).default(0),
  bonusLevels: z.number().default(0),
  diceOverride: z.string().default(""),
  healAsTemp: z.boolean().default(true),
  description: z.string().default(""),
});

export const InvocationTraitSchema = z.object({
  id: z.string(),
  name: z.string().default("Nova Característica"),
  description: z.string().default(""),
});

export const InvocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarUrl: z.string().optional(),
  invocationType: z.enum(["Shikigami", "Marionete", "Maldição Domada"]).default("Shikigami"),
  grade: z.string().default("4° Grau"),
  peCost: z.number().default(2),
  isActive: z.boolean().default(false),
  isStoredCurse: z.boolean().default(false),
  status: z.enum(["DISMISSED", "ACTIVE", "EXORCISED"]).optional(),
  freeReturn: z.boolean().default(false).optional(),
  returnsAtHalf: z.boolean().default(false).optional(),
  actions: z.array(InvocationActionSchema).optional(),
  traits: z.array(InvocationTraitSchema).optional(),
  hpCurrent: z.number().default(10),
  hpMax: z.number().default(10),
  ca: z.number().default(10),
  movement: z.number().default(9),
  attributes: z
    .record(z.enum(ATTRIBUTE_KEYS as unknown as [string, ...string[]]), z.number().min(0).max(30))
    .default({
      FOR: 10,
      DEX: 10,
      CON: 10,
      INT: 10,
      SAB: 10,
      PRE: 10,
    }),
  actionsAndTraits: z.string().default(""),
});

export type InvocationData = z.infer<typeof InvocationSchema>;
export type InvocationAction = z.infer<typeof InvocationActionSchema>;
export type InvocationTrait = z.infer<typeof InvocationTraitSchema>;
