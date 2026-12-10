import { prisma } from "@/lib/prisma";
import { syncBus } from "@/core/sync/eventEmitter";
import { CombatState, combatToTvData } from "@/core/initiative/initiativeTypes";
import { FMCharacterData, parseCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { generateId } from "@/lib/id";

// ────────────────────────────────────────────
// Helpers de servidor compartilhados entre as rotas de combate e rolagens
// ────────────────────────────────────────────

export function emitCombatUpdate(campaignId: string, combat: CombatState) {
  syncBus.emit(`campaign:${campaignId}`, {
    id: generateId("init"),
    type: "INITIATIVE_UPDATE",
    campaignId,
    payload: combatToTvData(combat),
    timestamp: Date.now(),
  });
}

export function emitCharacterUpdate(campaignId: string, characterId: string, name: string, data: FMCharacterData) {
  syncBus.emit(`campaign:${campaignId}`, {
    id: generateId("char"),
    type: "CHARACTER_UPDATE",
    campaignId,
    payload: { characterId, name, data },
    timestamp: Date.now(),
  });
}

export async function loadCombat(campaignId: string): Promise<CombatState | null> {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { activeCombat: true },
  });
  if (!campaign?.activeCombat) return null;
  try {
    return JSON.parse(campaign.activeCombat) as CombatState;
  } catch {
    return null;
  }
}

export async function saveCombat(campaignId: string, combat: CombatState) {
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { activeCombat: JSON.stringify(combat) },
  });
  emitCombatUpdate(campaignId, combat);
}

/**
 * Carrega a ficha, aplica a alteração e, se algo mudou, salva e notifica.
 * `mutate` devolve true quando alterou a ficha.
 */
export async function updateSheet(
  campaignId: string,
  characterId: string,
  mutate: (sheet: FMCharacterData) => boolean
): Promise<FMCharacterData | null> {
  const char = await prisma.character.findUnique({ where: { id: characterId } });
  if (!char) return null;
  const sheet = parseCharacterData(char.data);
  if (!mutate(sheet)) return sheet;
  await prisma.character.update({
    where: { id: characterId },
    data: { data: JSON.stringify(sheet) },
  });
  emitCharacterUpdate(campaignId, characterId, char.name, sheet);
  return sheet;
}

/**
 * Sincroniza PV/PE dos participantes do combate de volta para as fichas
 * (personagens e invocações de personagens).
 */
export async function syncParticipantsToSheets(campaignId: string, combat: CombatState) {
  for (const p of combat.participants) {
    try {
      if (p.characterId) {
        await updateSheet(campaignId, p.characterId, (sheet) => {
          let changed = false;
          if (sheet.hp.current !== p.currentHp) {
            sheet.hp.current = p.currentHp;
            changed = true;
          }
          if (p.tempHp !== undefined && sheet.hp.temp !== p.tempHp) {
            sheet.hp.temp = p.tempHp;
            changed = true;
          }
          if (p.currentEnergy !== undefined && sheet.energy.current !== p.currentEnergy) {
            sheet.energy.current = p.currentEnergy;
            changed = true;
          }
          return changed;
        });
      } else if (p.invocation) {
        const { ownerCharacterId, invocationId } = p.invocation;
        await updateSheet(campaignId, ownerCharacterId, (sheet) => {
          const inv = sheet.invocations.find((i) => i.id === invocationId);
          if (!inv || inv.hpCurrent === p.currentHp) return false;
          inv.hpCurrent = p.currentHp;
          return true;
        });
      }
    } catch (err) {
      console.warn("Erro ao sincronizar participante com ficha:", err);
    }
  }
}
