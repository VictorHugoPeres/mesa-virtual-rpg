import { z } from "zod";

export const BACKUP_FORMAT = "d20-campaign-backup";
export const BACKUP_VERSION = 1;

export const CampaignBackupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  campaign: z.object({
    id: z.string().optional(),
    name: z.string().min(1),
    systemId: z.string().min(1),
    generalNotes: z.string().default(""),
    activeProjection: z.string().nullable().optional(),
    activeCombat: z.string().nullable().optional(),
    activeAudio: z.string().nullable().optional(),
    activeMap: z.string().nullable().optional(),
  }),
  sessions: z
    .array(
      z.object({
        id: z.string(),
        sessionNumber: z.number().int().default(1),
        number: z.number().int().nullable().optional(),
        title: z.string().default("Nova Sessão"),
        status: z.string().default("ACTIVE"),
        startedAt: z.string().optional(),
        endedAt: z.string().nullable().optional(),
        notes: z.string().default(""),
      })
    )
    .default([]),
  characters: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1),
        type: z.string().default("PC"),
        avatarUrl: z.string().nullable().optional(),
        data: z.string().default("{}"),
      })
    )
    .default([]),
  diceLogs: z
    .array(
      z.object({
        sessionId: z.string().nullable().optional(),
        characterId: z.string().nullable().optional(),
        mode: z.string(),
        roller: z.string(),
        formula: z.string(),
        rawRoll: z.string(),
        modifier: z.number().int().default(0),
        total: z.number().int(),
        label: z.string().nullable().optional(),
        isCritical: z.boolean().default(false),
        isFumble: z.boolean().default(false),
        effectMeta: z.string().nullable().optional(),
        createdAt: z.string().optional(),
      })
    )
    .default([]),
  mediaAssets: z
    .array(
      z.object({
        title: z.string(),
        url: z.string(),
        category: z.string().default("SCENE"),
        notes: z.string().nullable().optional(),
      })
    )
    .default([]),
  tacticalMaps: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string(),
        imageUrl: z.string(),
        gridEnabled: z.boolean().default(true),
        gridSize: z.number().int().default(50),
        gridColor: z.string().default("#ffffff"),
        gridOpacity: z.number().default(0.2),
        metersPerGrid: z.number().default(1.5),
        cameraState: z.string().default('{"zoom":1,"panX":0,"panY":0}'),
        elementsData: z.string().default("[]"),
        fogData: z.string().default("[]"),
      })
    )
    .default([]),
});

export type CampaignBackup = z.infer<typeof CampaignBackupSchema>;

export function remapActiveCombatIds(
  raw: string | null | undefined,
  charMap: Map<string, string>
): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.participants)) {
      parsed.participants = parsed.participants.map((p: Record<string, unknown>) => {
        const next = { ...p };
        if (typeof next.characterId === "string" && charMap.has(next.characterId)) {
          next.characterId = charMap.get(next.characterId);
        }
        if (next.invocation && typeof next.invocation === "object") {
          const inv = { ...(next.invocation as Record<string, unknown>) };
          if (typeof inv.ownerCharacterId === "string" && charMap.has(inv.ownerCharacterId)) {
            inv.ownerCharacterId = charMap.get(inv.ownerCharacterId);
          }
          next.invocation = inv;
        }
        return next;
      });
    }
    return JSON.stringify(parsed);
  } catch {
    return raw;
  }
}

export function remapMapElementsIds(
  raw: string,
  charMap: Map<string, string>
): string {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return raw;
    return JSON.stringify(
      parsed.map((el: Record<string, unknown>) => {
        if (el && typeof el.characterId === "string" && charMap.has(el.characterId)) {
          return { ...el, characterId: charMap.get(el.characterId) };
        }
        return el;
      })
    );
  } catch {
    return raw;
  }
}
