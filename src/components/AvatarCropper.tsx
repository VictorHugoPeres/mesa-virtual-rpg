"use client";

import { useRef, useState, useEffect, useCallback, PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw, Loader2, Check, AlertCircle } from "lucide-react";

interface AvatarCropperProps {
  src: string;
  campaignId: string;
  title: string;
  isExternalUrl?: boolean;
  onCropped: (uploadedUrl: string) => void;
  onUseOriginal?: () => void;
  onCancel: () => void;
}

const PREVIEW_SIZE = 220;
const OUTPUT_SIZE = 400;

export function AvatarCropper({
  src,
  campaignId,
  title,
  isExternalUrl = false,
  onCropped,
  onUseOriginal,
  onCancel,
}: AvatarCropperProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [corsError, setCorsError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    setLoading(true);
    setCorsError(false);
    setErrorMsg(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    if (isExternalUrl || src.startsWith("http")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      setImgEl(img);
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
      setLoading(false);
    };
    img.onerror = () => {
      setImgEl(null);
      setLoading(false);
      if (isExternalUrl || src.startsWith("http")) {
        setCorsError(true);
      } else {
        setErrorMsg("Não foi possível carregar esta imagem.");
      }
    };
    img.src = src;
  }, [src, isExternalUrl]);

  // Escala base para cobrir o círculo de preview (object-cover)
  const baseScale =
    imgSize.w > 0 && imgSize.h > 0
      ? Math.max(PREVIEW_SIZE / imgSize.w, PREVIEW_SIZE / imgSize.h)
      : 1;

  const totalScale = baseScale * zoom;
  const drawW = imgSize.w * totalScale;
  const drawH = imgSize.h * totalScale;

  const clampOffset = useCallback(
    (x: number, y: number, z: number) => {
      if (imgSize.w <= 0 || imgSize.h <= 0) return { x: 0, y: 0 };
      const s = baseScale * z;
      const maxX = Math.max(0, (imgSize.w * s - PREVIEW_SIZE) / 2);
      const maxY = Math.max(0, (imgSize.h * s - PREVIEW_SIZE) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [imgSize.w, imgSize.h, baseScale]
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!imgEl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleApply = async () => {
    if (!imgEl) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas indisponível");

      const ratio = OUTPUT_SIZE / PREVIEW_SIZE;
      ctx.fillStyle = "#0B0C0E";
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      const outW = drawW * ratio;
      const outH = drawH * ratio;
      const outX = OUTPUT_SIZE / 2 - outW / 2 + offset.x * ratio;
      const outY = OUTPUT_SIZE / 2 - outH / 2 + offset.y * ratio;
      ctx.drawImage(imgEl, outX, outY, outW, outH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.92)
      );
      if (!blob) throw new Error("Falha ao gerar recorte");

      const safeTitle = (title || "avatar")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .toLowerCase();
      const file = new File([blob], `${safeTitle || "avatar"}.webp`, { type: "image/webp" });

      const formData = new FormData();
      formData.append("file", file);
      formData.append("campaignId", campaignId);
      formData.append("title", title || "Avatar");
      formData.append("category", "NPC");

      const res = await fetch("/api/media/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.media?.url) {
        throw new Error(data.error || "Falha ao salvar recorte.");
      }

      onCropped(data.media.url);
    } catch {
      setErrorMsg("Bloqueio de CORS ou erro ao recortar esta imagem.");
      if (isExternalUrl || src.startsWith("http")) setCorsError(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-zinc-400 text-xs">
        <Loader2 className="w-5 h-5 animate-spin text-rose-400" />
        <span>Carregando imagem para recorte...</span>
      </div>
    );
  }

  if (corsError) {
    return (
      <div className="p-3 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-3 text-xs">
        <div className="flex items-start gap-2 text-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-snug">
            O site desta URL bloqueou a edição por segurança (CORS). Você pode salvar a URL original sem recortar ou enviar a imagem do seu dispositivo.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg border border-[#23272F] text-zinc-400 hover:text-white cursor-pointer"
          >
            Voltar
          </button>
          {onUseOriginal && (
            <button
              type="button"
              onClick={onUseOriginal}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
            >
              Usar URL original
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-col items-center gap-2">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative rounded-full overflow-hidden border-2 border-rose-500/70 bg-[#0B0C0E] touch-none cursor-grab active:cursor-grabbing select-none shadow-lg"
          style={{ width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` }}
        >
          {imgEl && (
            <img
              src={src}
              alt="Recorte"
              draggable={false}
              className="absolute pointer-events-none max-w-none"
              style={{
                width: `${drawW}px`,
                height: `${drawH}px`,
                left: `${PREVIEW_SIZE / 2 - drawW / 2 + offset.x}px`,
                top: `${PREVIEW_SIZE / 2 - drawH / 2 + offset.y}px`,
              }}
            />
          )}
        </div>
        <p className="text-[10px] text-zinc-400">
          Arraste a imagem para enquadrar • Use o controle abaixo para dar zoom
        </p>
      </div>

      {/* Slider de Zoom + Resetar */}
      <div className="flex items-center gap-2.5 px-1">
        <span className="text-[10px] font-bold text-zinc-400 uppercase shrink-0">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => handleZoomChange(Number(e.target.value))}
          className="flex-1 accent-rose-500 cursor-pointer"
        />
        <span className="text-[11px] font-mono text-zinc-200 w-9 text-right">
          {zoom.toFixed(1)}×
        </span>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setOffset({ x: 0, y: 0 });
          }}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 text-[10px] font-semibold cursor-pointer"
          title="Resetar posição e zoom"
        >
          <RotateCcw className="w-3 h-3" /> Resetar
        </button>
      </div>

      {errorMsg && <p className="text-[11px] text-rose-400 text-center">{errorMsg}</p>}

      <div className="flex justify-end gap-2 pt-2 border-t border-[#23272F]">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="px-3 py-1.5 rounded-lg border border-[#23272F] text-zinc-400 hover:text-white cursor-pointer disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleApply}
          disabled={saving || !imgEl}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          Aplicar
        </button>
      </div>
    </div>
  );
}
