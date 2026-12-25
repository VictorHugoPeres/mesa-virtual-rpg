import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; mapId: string }> }
) {
  try {
    const { mapId } = await params;
    const map = await prisma.tacticalMap.findUnique({
      where: { id: mapId },
    });

    if (!map) {
      return NextResponse.json({ error: "Mapa não encontrado" }, { status: 404 });
    }

    return NextResponse.json({ map });
  } catch (err) {
    console.error("Erro ao buscar mapa:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; mapId: string }> }
) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const { id: campaignId, mapId } = await params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};

    if (body.title !== undefined) updateData.title = String(body.title).trim();
    if (body.imageUrl !== undefined) updateData.imageUrl = String(body.imageUrl).trim();
    if (body.gridEnabled !== undefined) updateData.gridEnabled = Boolean(body.gridEnabled);
    if (body.gridSize !== undefined) updateData.gridSize = Number(body.gridSize);
    if (body.gridColor !== undefined) updateData.gridColor = String(body.gridColor);
    if (body.gridOpacity !== undefined) updateData.gridOpacity = Number(body.gridOpacity);
    if (body.metersPerGrid !== undefined) updateData.metersPerGrid = Number(body.metersPerGrid);
    if (body.cameraState !== undefined) {
      updateData.cameraState = typeof body.cameraState === "string"
        ? body.cameraState
        : JSON.stringify(body.cameraState);
    }
    if (body.elementsData !== undefined) {
      updateData.elementsData = typeof body.elementsData === "string"
        ? body.elementsData
        : JSON.stringify(body.elementsData);
    }
    if (body.fogData !== undefined) {
      updateData.fogData = typeof body.fogData === "string"
        ? body.fogData
        : JSON.stringify(body.fogData);
    }

    const updated = await prisma.tacticalMap.update({
      where: { id: mapId },
      data: updateData,
    });

    // Mantém campaign.activeMap sempre sincronizado com as alterações salvas
    // (evita estado antigo/desalinhado ao dar F5 no Telão ou Celular).
    try {
      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
        select: { activeMap: true },
      });

      if (campaign?.activeMap) {
        const activeObj = JSON.parse(campaign.activeMap);
        const applyPatch = (target: Record<string, unknown>) => {
          if (updateData.title !== undefined) target.title = updateData.title;
          if (updateData.imageUrl !== undefined) target.imageUrl = updateData.imageUrl;
          if (updateData.gridEnabled !== undefined) target.gridEnabled = updateData.gridEnabled;
          if (updateData.gridSize !== undefined) target.gridSize = updateData.gridSize;
          if (updateData.gridColor !== undefined) target.gridColor = updateData.gridColor;
          if (updateData.gridOpacity !== undefined) target.gridOpacity = updateData.gridOpacity;
          if (updateData.metersPerGrid !== undefined) target.metersPerGrid = updateData.metersPerGrid;
          if (updateData.elementsData !== undefined) target.elementsData = updateData.elementsData;
          if (updateData.fogData !== undefined) target.fogData = updateData.fogData;
          if (updateData.cameraState !== undefined) {
            try {
              target.cameraState = JSON.parse(String(updateData.cameraState));
            } catch {}
          }
        };

        let activeChanged = false;
        if (activeObj?.id === mapId) {
          applyPatch(activeObj);
          activeChanged = true;
        }
        if (activeObj?.secondaryMapData?.id === mapId) {
          applyPatch(activeObj.secondaryMapData);
          activeChanged = true;
        }

        if (activeChanged) {
          await prisma.campaign.update({
            where: { id: campaignId },
            data: { activeMap: JSON.stringify(activeObj) },
          });
        }
      }
    } catch (syncErr) {
      console.warn("Aviso ao sincronizar activeMap após PUT:", syncErr);
    }

    return NextResponse.json({ map: updated });
  } catch (err) {
    console.error("Erro ao atualizar mapa:", err);
    return NextResponse.json({ error: "Erro ao atualizar mapa" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; mapId: string }> }
) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const { mapId } = await params;
    await prisma.tacticalMap.delete({
      where: { id: mapId },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erro ao excluir mapa:", err);
    return NextResponse.json({ error: "Erro ao excluir mapa" }, { status: 500 });
  }
}
