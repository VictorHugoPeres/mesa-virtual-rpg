import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const { id } = await params;
    const original = await prisma.character.findUnique({ where: { id } });
    if (!original) {
      return NextResponse.json({ error: "Personagem não encontrado." }, { status: 404 });
    }

    const copy = await prisma.character.create({
      data: {
        name: `${original.name} (Cópia)`,
        type: original.type,
        avatarUrl: original.avatarUrl,
        campaignId: original.campaignId,
        data: original.data,
      },
    });

    return NextResponse.json({ character: copy }, { status: 201 });
  } catch (err) {
    console.error("Erro ao duplicar personagem:", err);
    return NextResponse.json({ error: "Erro ao duplicar personagem." }, { status: 500 });
  }
}
