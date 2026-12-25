import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSystem } from "@/core/systems-registry/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: campaignId } = await params;
    const characters = await prisma.character.findMany({
      where: { campaignId },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ characters });
  } catch (error) {
    console.error("Erro ao buscar personagens:", error);
    return NextResponse.json(
      { error: "Erro interno ao buscar personagens." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: campaignId } = await params;
    const body = await req.json();

    const name = String(body.name || "").trim();
    const type = body.type === "THREAT" ? "THREAT" : body.type === "NPC" ? "NPC" : "PC";

    if (!name) {
      return NextResponse.json(
        { error: "O nome do personagem é obrigatório." },
        { status: 400 }
      );
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campanha não encontrada." },
        { status: 404 }
      );
    }

    const system = getServerSystem(campaign.systemId);
    let finalDataString: string;
    if (body.data) {
      finalDataString = typeof body.data === "string" ? body.data : JSON.stringify(body.data);
    } else {
      const initialSheet = system.adapters.createDefaultCharacter(name, type, {
        specialization: body.specialization,
        origin: body.origin,
      });
      if (initialSheet && typeof initialSheet === "object" && "campaign" in initialSheet) {
        (initialSheet as Record<string, unknown>).campaign = campaign.name;
      }
      finalDataString = JSON.stringify(initialSheet);
    }

    const character = await prisma.character.create({
      data: {
        name,
        type,
        campaignId,
        avatarUrl: body.avatarUrl || null,
        data: finalDataString,
      },
    });

    return NextResponse.json({ character }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar personagem:", error);
    return NextResponse.json(
      { error: "Erro interno ao criar personagem." },
      { status: 500 }
    );
  }
}
