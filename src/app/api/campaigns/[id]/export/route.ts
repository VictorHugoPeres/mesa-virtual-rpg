import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";
import { BACKUP_FORMAT, BACKUP_VERSION } from "@/lib/backup/campaignBackupSchema";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const { id } = await params;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        sessions: { orderBy: { sessionNumber: "asc" } },
        characters: { orderBy: { createdAt: "asc" } },
        mediaAssets: { orderBy: { createdAt: "asc" } },
        tacticalMaps: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 });
    }

    const diceLogs = await prisma.diceLog.findMany({
      where: { campaignId: id },
      orderBy: { createdAt: "asc" },
    });

    const payload = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      campaign: {
        id: campaign.id,
        name: campaign.name,
        systemId: campaign.systemId,
        generalNotes: campaign.generalNotes,
        activeProjection: campaign.activeProjection,
        activeCombat: campaign.activeCombat,
        activeAudio: campaign.activeAudio,
        activeMap: campaign.activeMap,
      },
      sessions: campaign.sessions.map((s) => ({
        id: s.id,
        sessionNumber: s.sessionNumber,
        number: s.number,
        title: s.title,
        status: s.status,
        startedAt: s.startedAt.toISOString(),
        endedAt: s.endedAt ? s.endedAt.toISOString() : null,
        notes: s.notes,
      })),
      characters: campaign.characters.map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
        avatarUrl: c.avatarUrl,
        data: c.data,
      })),
      diceLogs: diceLogs.map((d) => ({
        sessionId: d.sessionId,
        characterId: d.characterId,
        mode: d.mode,
        roller: d.roller,
        formula: d.formula,
        rawRoll: d.rawRoll,
        modifier: d.modifier,
        total: d.total,
        label: d.label,
        isCritical: d.isCritical,
        isFumble: d.isFumble,
        effectMeta: d.effectMeta ?? null,
        createdAt: d.createdAt.toISOString(),
      })),
      mediaAssets: campaign.mediaAssets.map((m) => ({
        title: m.title,
        url: m.url,
        category: m.category,
        notes: m.notes,
      })),
      tacticalMaps: campaign.tacticalMaps.map((t) => ({
        id: t.id,
        title: t.title,
        imageUrl: t.imageUrl,
        gridEnabled: t.gridEnabled,
        gridSize: t.gridSize,
        gridColor: t.gridColor,
        gridOpacity: t.gridOpacity,
        metersPerGrid: t.metersPerGrid,
        cameraState: t.cameraState,
        elementsData: t.elementsData,
        fogData: t.fogData,
      })),
    };

    const slug = campaign.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "campanha";

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="d20-backup-${slug}.json"`,
      },
    });
  } catch (err) {
    console.error("Erro ao exportar campanha:", err);
    return NextResponse.json({ error: "Erro ao exportar backup." }, { status: 500 });
  }
}
