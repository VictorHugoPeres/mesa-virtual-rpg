import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMasterApi } from "@/lib/auth/masterPin";
import crypto from "crypto";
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

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "audio/mpeg": ".mp3",
  "audio/wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/webm": ".webm",
};

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function sanitizeBaseName(rawName: string): string {
  const normalized = rawName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return normalized || "arquivo";
}

export async function POST(req: NextRequest) {
  const denied = await requireMasterApi();
  if (denied) return denied;

  let writtenPath: string | null = null;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const campaignId = String(formData.get("campaignId") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "SCENE").trim() || "SCENE";
    const notesRaw = formData.get("notes");
    const notes = typeof notesRaw === "string" && notesRaw.trim() ? notesRaw.trim() : null;

    if (!file || !campaignId || !title) {
      return NextResponse.json(
        { error: "file, campaignId e title são obrigatórios." },
        { status: 400 }
      );
    }

    const campaignExists = await prisma.campaign.findUnique({
      where: { id: campaignId },
      select: { id: true },
    });
    if (!campaignExists) {
      return NextResponse.json(
        { error: "Campanha não encontrada para vincular o arquivo." },
        { status: 404 }
      );
    }

    // Extrai extensão com segurança antes de limpar emojis/símbolos do nome base
    const originalName = typeof file.name === "string" ? file.name : "";
    const rawExt = path.extname(originalName).toLowerCase();
    const ext = rawExt || MIME_TO_EXT[file.type] || ".png";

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

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const rawBase = rawExt ? path.basename(originalName, rawExt) : originalName;
    const sanitizedBase = sanitizeBaseName(rawBase);
    const shortHash = crypto.randomBytes(3).toString("hex");
    const cleanFileName = `${Date.now()}-${shortHash}-${sanitizedBase}${ext}`;

    const uploadDir = path.resolve(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const destination = path.resolve(uploadDir, cleanFileName);
    if (!destination.startsWith(uploadDir + path.sep)) {
      return NextResponse.json(
        { error: "Caminho de arquivo inválido." },
        { status: 400 }
      );
    }

    await fs.writeFile(destination, buffer);
    writtenPath = destination;

    const publicUrl = `/api/uploads/${cleanFileName}`;

    const media = await prisma.mediaAsset.create({
      data: {
        campaignId,
        title,
        url: publicUrl,
        category,
        notes,
      },
    });

    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    if (writtenPath) {
      await fs.unlink(writtenPath).catch(() => {});
    }
    console.error("Erro no upload de mídia:", err);
    const detail = err instanceof Error ? err.message : "Erro desconhecido";
    const code = (err as { code?: string })?.code;
    const hint =
      code === "P2003"
        ? "Campanha inválida no banco de dados."
        : code === "EACCES" || code === "EPERM"
        ? "Sem permissão de escrita em public/uploads/."
        : `Falha ao processar upload (${detail.slice(0, 120)}).`;
    return NextResponse.json({ error: hint }, { status: 500 });
  }
}
