import { z } from "zod";
import { ATTRIBUTE_KEYS } from "./constants";
import { InvocationSchema } from "./invocationSchema";

export type { InvocationData, InvocationAction, InvocationTrait } from "./invocationSchema";

// ────────────────────────────────────────────
// Sub-schemas da ficha F&M v2.5
// ────────────────────────────────────────────

const SkillDataSchema = z.object({
  trained: z.boolean().default(false),
  expert: z.boolean().default(false),
  otherBonus: z.number().default(0),
});

const ResourceBarSchema = z.object({
  current: z.number(),
  max: z.number(),
  temp: z.number().default(0),
});

const WeaponSchema = z.object({
  name: z.string(),
  attackBonus: z.number().default(0),
  damage: z.string(),
  critical: z.string().default("20"),
  damageType: z.string().default(""),
  range: z.string().default(""),
});

const DeathSavesSchema = z.object({
  successes: z.number().min(0).max(3).default(0),
  failures: z.number().min(0).max(3).default(0),
});

export const SpellSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.number().default(0),
  peCost: z.number().default(0),
  action: z.string().default("Ação Padrão"),
  range: z.string().default("9m"),
  duration: z.string().default("Instantânea"),
  effect: z.string().default(""),
});

export type SpellDef = z.infer<typeof SpellSchema>;

const AptitudesSchema = z.object({
  aura: z.number().min(0).max(5).default(0),
  control: z.number().min(0).max(5).default(0),
  domain: z.number().min(0).max(5).default(0),
  barrier: z.number().min(0).max(5).default(0),
  rct: z.number().min(0).max(5).default(0),
  special: z.number().min(0).max(5).default(0),
});

const DomainExpansionSchema = z.object({
  name: z.string().default(""),
  type: z.string().default("Letal"),
  description: z.string().default(""),
  cost: z.number().default(10),
});

const CursedProfileSchema = z.object({
  techniqueName: z.string().default(""),
  techniqueDesc: z.string().default(""),
  techniqueAttribute: z.string().default("INT"),
  techniqueDC: z.number().default(10),
  techniqueAttack: z.number().default(2),
  techniqueSkill: z.string().default("Feitiçaria"),
  aptitudes: AptitudesSchema.default({
    aura: 0,
    control: 0,
    domain: 0,
    barrier: 0,
    rct: 0,
    special: 0,
  }),
  spells: z.array(SpellSchema).default([]),
  domainExpansion: DomainExpansionSchema.default({
    name: "",
    type: "Letal",
    description: "",
    cost: 10,
  }),
});

const PersonalAspectsSchema = z.object({
  age: z.string().default(""),
  gender: z.string().default(""),
  height: z.string().default(""),
  weight: z.string().default(""),
  eyes: z.string().default(""),
  hair: z.string().default(""),
  skin: z.string().default(""),
  clothing: z.string().default(""),
  aura: z.string().default(""),
  personality: z.string().default(""),
  ideals: z.string().default(""),
  bonds: z.string().default(""),
  flaws: z.string().default(""),
  innateDomain: z.string().default(""),
  backstory: z.string().default(""),
});

const InventoryItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  quantity: z.number().default(1),
  slots: z.number().default(1),
  cost: z.string().default(""),
  description: z.string().default(""),
});

// InvocationSchema importado de ./invocationSchema

const TrainingProgressSchema = z.object({
  stage1: z.boolean().default(false),
  stage2: z.boolean().default(false),
  stage3: z.boolean().default(false),
  stage4: z.boolean().default(false),
  completed: z.boolean().default(false),
  targetLabel: z.string().optional(),
  aptitudeChoice: z.string().optional(),
  physicalBonus: z.record(z.string(), z.number()).optional(),
  skillInitialTrained: z.boolean().optional(),
  skillInitialExpert: z.boolean().optional(),
});

const FeatureSchema = z.object({
  id: z.string(),
  name: z.string(),
  current: z.number().default(0),
  max: z.number().default(0),
  cost: z.string().default(""),
  description: z.string().default(""),
});

// Pré-processamento retroativo para converter CAR -> PRE e descartar Luta/Pontaria
export function migrateLegacyCharacterData(val: unknown): unknown {
  if (!val || typeof val !== "object") return val;
  const obj = { ...(val as Record<string, unknown>) };

  // 1. Converte CAR -> PRE nos atributos
  if (obj.attributes && typeof obj.attributes === "object") {
    const attrs = { ...(obj.attributes as Record<string, unknown>) };
    if ("CAR" in attrs && !("PRE" in attrs)) {
      attrs.PRE = attrs.CAR;
    }
    delete attrs.CAR;
    obj.attributes = attrs;
  }

  if (obj.keyAttribute === "CAR") {
    obj.keyAttribute = "PRE";
  }

  if (obj.cursedProfile && typeof obj.cursedProfile === "object") {
    const cp = { ...(obj.cursedProfile as Record<string, unknown>) };
    if (cp.techniqueAttribute === "CAR") {
      cp.techniqueAttribute = "PRE";
    }
    obj.cursedProfile = cp;
  }

  // 2. Descarta graciosamente antigas perícias Luta e Pontaria
  if (obj.skills && typeof obj.skills === "object") {
    const skills = { ...(obj.skills as Record<string, unknown>) };
    delete skills["Luta"];
    delete skills["Pontaria"];
    obj.skills = skills;
  }

  // 3. Converte CAR -> PRE nas invocações
  if (Array.isArray(obj.invocations)) {
    obj.invocations = obj.invocations.map((inv) => {
      if (!inv || typeof inv !== "object") return inv;
      const invObj = { ...(inv as Record<string, unknown>) };
      if (invObj.attributes && typeof invObj.attributes === "object") {
        const attrs = { ...(invObj.attributes as Record<string, unknown>) };
        if ("CAR" in attrs && !("PRE" in attrs)) {
          attrs.PRE = attrs.CAR;
        }
        delete attrs.CAR;
        invObj.attributes = attrs;
      }
      return invObj;
    });
  }

  return obj;
}

const RawFMCharacterDataSchema = z.object({
  level: z.number().min(1).max(20).default(1),
  xp: z.number().default(0),
  origin: z.string().default("Inato"),
  clan: z.string().default(""),
  specialization: z.string().default("Lutador"),
  technique: z.string().default(""),
  grade: z.string().default("4° Grau"),
  player: z.string().default(""),
  campaign: z.string().default(""),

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

  keyAttribute: z.string().default("FOR"),

  hp: ResourceBarSchema.default({ current: 10, max: 10, temp: 0 }),
  energy: ResourceBarSchema.default({ current: 4, max: 4, temp: 0 }),
  integrity: ResourceBarSchema.default({ current: 10, max: 10, temp: 0 }),

  defense: z
    .object({
      natural: z.number().default(10),
      uniform: z.number().default(0),
      shield: z.number().default(0),
      dexMod: z.number().default(0),
      other: z.number().default(0),
      total: z.number().default(10),
    })
    .default({
      natural: 10,
      uniform: 0,
      shield: 0,
      dexMod: 0,
      other: 0,
      total: 10,
    }),

  attention: z.number().default(10),
  initiative: z.number().default(0),
  movement: z.number().default(9),

  deathSaves: DeathSavesSchema.default({ successes: 0, failures: 0 }),

  hitDice: z
    .object({
      die: z.string().default("d10"),
      total: z.number().default(1),
      spent: z.number().default(0),
    })
    .default({ die: "d10", total: 1, spent: 0 }),

  skills: z.record(z.string(), SkillDataSchema).default({}),
  weapons: z.array(WeaponSchema).default([]),
  features: z.array(FeatureSchema).default([]),

  cursedProfile: CursedProfileSchema.default({
    techniqueName: "",
    techniqueDesc: "",
    techniqueAttribute: "INT",
    techniqueDC: 10,
    techniqueAttack: 2,
    techniqueSkill: "Feitiçaria",
    aptitudes: { aura: 0, control: 0, domain: 0, barrier: 0, rct: 0, special: 0 },
    spells: [],
    domainExpansion: { name: "", type: "Letal", description: "", cost: 10 },
  }),

  personal: PersonalAspectsSchema.default({
    age: "",
    gender: "",
    height: "",
    weight: "",
    eyes: "",
    hair: "",
    skin: "",
    clothing: "",
    aura: "",
    personality: "",
    ideals: "",
    bonds: "",
    flaws: "",
    innateDomain: "",
    backstory: "",
  }),

  inventory: z.array(InventoryItemSchema).default([]),
  invocations: z.array(InvocationSchema).default([]),
  trainings: z.record(z.string(), TrainingProgressSchema).default({}),
  interludeFocus: z.number().min(0).default(2).optional(),
  classLevels: z.record(z.string(), z.number().int().min(1).max(20)).optional(),
  talents: z
    .array(
      z.object({
        name: z.string(),
        description: z.string().default(""),
      })
    )
    .optional(),
  learnedAptitudes: z
    .array(
      z.object({
        name: z.string(),
        category: z.string().default("Aura"),
        description: z.string().default(""),
      })
    )
    .optional(),
  levelHistory: z
    .array(
      z.object({
        level: z.number().int().min(1).max(20),
        specialization: z.string(),
        hpGained: z.number().default(0),
        peGained: z.number().default(0),
        isMulticlass: z.boolean().optional(),
        summary: z.string().optional(),
      })
    )
    .optional(),
  notes: z.string().default(""),
});

export const FMCharacterDataSchema = z.preprocess(migrateLegacyCharacterData, RawFMCharacterDataSchema);

export type FMCharacterData = z.infer<typeof RawFMCharacterDataSchema>;

export function serializeCharacterData(data: FMCharacterData): string {
  return JSON.stringify(data);
}

export function parseCharacterData(raw: string): FMCharacterData {
  const json = JSON.parse(raw);
  return FMCharacterDataSchema.parse(json);
}
