import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";
import fs from "fs/promises";
import path from "path";

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".mp3",
  ".wav",
  ".ogg",
  ".m4a",
  ".webm",
]);

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(req: NextRequest) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const campaignId = formData.get("campaignId") as string | null;
    const title = formData.get("title") as string | null;
    const category = (formData.get("category") as string | null) || "SCENE";
    const notes = formData.get("notes") as string | null;

    if (!file || !campaignId || !title) {
      return NextResponse.json(
        { error: "file, campaignId e title são obrigatórios" },
        { status: 400 }
      );
    }

    const ext = (path.extname(file.name) || ".png").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Extensão de arquivo não permitida (${ext}).` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Arquivo excede o limite máximo permitido de 20 MB." },
        { status: 413 }
      );
    }

    // Sanitiza e gera nome único para o arquivo
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const baseName = path.basename(file.name, path.extname(file.name));
    const sanitizedBase = baseName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove acentos
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-") // troca espaços e caracteres especiais por -
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const cleanFileName = `${Date.now()}-${sanitizedBase || "midia"}${ext.toLowerCase()}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // Garante que o diretório existe
    await fs.mkdir(uploadDir, { recursive: true });

    const destination = path.join(uploadDir, cleanFileName);
    await fs.writeFile(destination, buffer);

    const publicUrl = `/api/uploads/${cleanFileName}`;

    const media = await prisma.mediaAsset.create({
      data: {
        campaignId,
        title: title.trim(),
        url: publicUrl,
        category,
        notes: notes ? notes.trim() : null,
      },
    });

    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    console.error("Erro no upload de mídia:", err);
    return NextResponse.json(
      { error: "Falha ao processar upload" },
      { status: 500 }
    );
  }
}
