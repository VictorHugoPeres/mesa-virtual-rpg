import { z } from "zod";

export const TemplateResourceSchema = z.object({
  current: z.number().default(10),
  max: z.number().default(10),
  temp: z.number().default(0),
});

export const TemplateCharacterDataSchema = z.object({
  level: z.number().int().min(1).default(1),
  role: z.string().default("Aventureiro"),
  hp: TemplateResourceSchema.default({ current: 20, max: 20, temp: 0 }),
  resource: TemplateResourceSchema.default({ current: 10, max: 10, temp: 0 }),
  defense: z.number().default(10),
  initiativeBonus: z.number().default(0),
  attributes: z
    .object({
      FOR: z.number().default(10),
      DES: z.number().default(10),
      CON: z.number().default(10),
      INT: z.number().default(10),
      SAB: z.number().default(10),
      CAR: z.number().default(10),
    })
    .default({ FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 }),
  notes: z.string().default(""),
});

export type TemplateCharacterData = z.infer<typeof TemplateCharacterDataSchema>;

export function createDefaultTemplateCharacter(
  name: string,
  _type: "PC" | "NPC" | "THREAT"
): TemplateCharacterData {
  return TemplateCharacterDataSchema.parse({
    notes: name ? `Ficha inicial de ${name}.` : "",
  });
}

export function parseTemplateCharacter(raw: unknown): TemplateCharacterData {
  if (typeof raw === "string") {
    try {
      return TemplateCharacterDataSchema.parse(JSON.parse(raw));
    } catch {
      return TemplateCharacterDataSchema.parse({});
    }
  }
  const parsed = TemplateCharacterDataSchema.safeParse(raw);
  return parsed.success ? parsed.data : TemplateCharacterDataSchema.parse({});
}
