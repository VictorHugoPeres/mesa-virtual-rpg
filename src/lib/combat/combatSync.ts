import { prisma } from "@/lib/prisma";
import { syncBus } from "@/core/sync/eventEmitter";
import { CombatState, combatToTvData } from "@/core/initiative/initiativeTypes";
import { getServerSystem } from "@/core/systems-registry/server";
import type { SystemAdapters } from "@/core/systems-registry/types";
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

export function emitCharacterUpdate(campaignId: string, characterId: string, name: string, data: unknown) {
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
 * Carrega a ficha pelo systemId da campanha, aplica a alteração via callback
 * agnóstico (recebendo os adapters do sistema) e, se algo mudou, salva e notifica.
 */
export async function updateSheet(
  campaignId: string,
  characterId: string,
  mutate: (sheet: any, adapters: SystemAdapters) => boolean
): Promise<unknown | null> {
  const char = await prisma.character.findUnique({
    where: { id: characterId },
    include: { campaign: { select: { systemId: true } } },
  });
  if (!char) return null;
  const system = getServerSystem(char.campaign?.systemId);
  const sheet = system.adapters.parseCharacter(char.data);
  if (!mutate(sheet, system.adapters)) return sheet;
  await prisma.character.update({
    where: { id: characterId },
    data: { data: JSON.stringify(sheet) },
  });
  emitCharacterUpdate(campaignId, characterId, char.name, sheet);
  return sheet;
}

/**
 * Sincroniza PV/PE dos participantes do combate de volta para as fichas
 * (personagens e invocações opcionais de sistemas que suportam invocações).
 */
export async function syncParticipantsToSheets(campaignId: string, combat: CombatState) {
  for (const p of combat.participants) {
    try {
      if (p.characterId) {
        await updateSheet(campaignId, p.characterId, (sheet, adapters) =>
          adapters.applyCombatDelta(sheet, {
            currentHp: p.currentHp,
            tempHp: p.tempHp,
            currentEnergy: p.currentEnergy,
          })
        );
      } else if (p.invocation) {
        const { ownerCharacterId, invocationId } = p.invocation;
        await updateSheet(campaignId, ownerCharacterId, (sheet, adapters) => {
          if (!adapters.applyInvocationDelta) return false;
          return adapters.applyInvocationDelta(sheet, {
            invocationId,
            hpCurrent: p.currentHp,
          });
        });
      }
    } catch (err) {
      console.warn("Erro ao sincronizar participante com ficha:", err);
    }
  }
}
