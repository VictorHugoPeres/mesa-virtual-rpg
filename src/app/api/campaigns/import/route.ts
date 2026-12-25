import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";
import {
  CampaignBackupSchema,
  remapActiveCombatIds,
  remapMapElementsIds,
} from "@/lib/backup/campaignBackupSchema";

export async function POST(req: NextRequest) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const body = await req.json();
    const parsed = CampaignBackupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Arquivo de backup inválido ou incompatível.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const backup = parsed.data;

    const createdCampaign = await prisma.$transaction(async (tx) => {
      // 1. Cria campanha com ID novo
      const campaign = await tx.campaign.create({
        data: {
          name: `${backup.campaign.name} (Importada)`,
          systemId: backup.campaign.systemId,
          generalNotes: backup.campaign.generalNotes,
          activeProjection: backup.campaign.activeProjection ?? null,
          activeAudio: backup.campaign.activeAudio ?? null,
        },
      });

      // 2. Recria personagens e monta mapa oldId -> newId
      const charIdMap = new Map<string, string>();
      for (const ch of backup.characters) {
        const created = await tx.character.create({
          data: {
            campaignId: campaign.id,
            name: ch.name,
            type: ch.type,
            avatarUrl: ch.avatarUrl ?? null,
            data: ch.data,
          },
        });
        charIdMap.set(ch.id, created.id);
      }

      // 3. Recria sessões e monta mapa oldId -> newId
      const sessionIdMap = new Map<string, string>();
      for (const s of backup.sessions) {
        const created = await tx.session.create({
          data: {
            campaignId: campaign.id,
            sessionNumber: s.sessionNumber,
            number: s.number ?? s.sessionNumber,
            title: s.title,
            status: s.status,
            startedAt: s.startedAt ? new Date(s.startedAt) : new Date(),
            endedAt: s.endedAt ? new Date(s.endedAt) : null,
            notes: s.notes,
          },
        });
        sessionIdMap.set(s.id, created.id);
      }

      // 4. Recria rolagem de dados com IDs remapeados
      for (const log of backup.diceLogs) {
        await tx.diceLog.create({
          data: {
            campaignId: campaign.id,
            sessionId: log.sessionId ? sessionIdMap.get(log.sessionId) ?? null : null,
            characterId: log.characterId ? charIdMap.get(log.characterId) ?? null : null,
            mode: log.mode,
            roller: log.roller,
            formula: log.formula,
            rawRoll: log.rawRoll,
            modifier: log.modifier,
            total: log.total,
            label: log.label ?? null,
            isCritical: log.isCritical,
            isFumble: log.isFumble,
            effectMeta: log.effectMeta ?? null,
            createdAt: log.createdAt ? new Date(log.createdAt) : new Date(),
          },
        });
      }

      // 5. Recria mídias
      for (const asset of backup.mediaAssets) {
        await tx.mediaAsset.create({
          data: {
            campaignId: campaign.id,
            title: asset.title,
            url: asset.url,
            category: asset.category,
            notes: asset.notes ?? null,
          },
        });
      }

      // 6. Recria mapas táticos remapeando characterId nos tokens
      const mapIdMap = new Map<string, string>();
      for (const tmap of backup.tacticalMaps) {
        const created = await tx.tacticalMap.create({
          data: {
            campaignId: campaign.id,
            title: tmap.title,
            imageUrl: tmap.imageUrl,
            gridEnabled: tmap.gridEnabled,
            gridSize: tmap.gridSize,
            gridColor: tmap.gridColor,
            gridOpacity: tmap.gridOpacity,
            metersPerGrid: tmap.metersPerGrid,
            cameraState: tmap.cameraState,
            elementsData: remapMapElementsIds(tmap.elementsData, charIdMap),
            fogData: tmap.fogData,
          },
        });
        if (tmap.id) mapIdMap.set(tmap.id, created.id);
      }

      // 7. Remapeia activeCombat e activeMap se existirem
      const nextCombat = remapActiveCombatIds(backup.campaign.activeCombat, charIdMap);
      let nextActiveMap = backup.campaign.activeMap ?? null;
      if (nextActiveMap) {
        try {
          const parsedMap = JSON.parse(nextActiveMap);
          if (parsedMap && typeof parsedMap.id === "string" && mapIdMap.has(parsedMap.id)) {
            parsedMap.id = mapIdMap.get(parsedMap.id);
          }
          if (Array.isArray(parsedMap?.elements)) {
            parsedMap.elements = parsedMap.elements.map((el: Record<string, unknown>) =>
              el && typeof el.characterId === "string" && charIdMap.has(el.characterId)
                ? { ...el, characterId: charIdMap.get(el.characterId) }
                : el
            );
          }
          nextActiveMap = JSON.stringify(parsedMap);
        } catch {
          // Mantém raw se não for JSON esperado
        }
      }

      if (nextCombat || nextActiveMap) {
        await tx.campaign.update({
          where: { id: campaign.id },
          data: { activeCombat: nextCombat, activeMap: nextActiveMap },
        });
      }

      return campaign;
    });

    return NextResponse.json({ success: true, campaign: createdCampaign }, { status: 201 });
  } catch (err) {
    console.error("Erro ao importar campanha:", err);
    return NextResponse.json({ error: "Erro ao importar backup." }, { status: 500 });
  }
}
