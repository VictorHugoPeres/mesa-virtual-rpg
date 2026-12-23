"use client";

import { useRef, useState } from "react";
import { Box, Plus, Image as ImageIcon, Upload, Loader2 } from "lucide-react";
import { useDialog } from "@/core/ui";
import { MapElement, PRESET_PROPS, PresetProp } from "./elementTypes";
import { GalleryMediaPicker } from "../GalleryMediaPicker";
import { generateId } from "@/lib/id";

interface PropPickerTabProps {
  campaignId: string;
  spawnPosition: { x: number; y: number };
  onAddElement: (elem: MapElement) => void;
  onClose: () => void;
}

export function PropPickerTab({
  campaignId,
  spawnPosition,
  onAddElement,
  onClose,
}: PropPickerTabProps) {
  const { toast } = useDialog();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [customName, setCustomName] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [customWidth, setCustomWidth] = useState(1);
  const [customHeight, setCustomHeight] = useState(1);
  const [customShape, setCustomShape] = useState<"rect" | "circle">("rect");
  const [showGallery, setShowGallery] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("campaignId", campaignId);
      const baseName = file.name.replace(/\.[^.]+$/, "");
      formData.append("title", customName.trim() || baseName);
      formData.append("category", "SCENE");
      const res = await fetch("/api/media/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.media?.url) {
        toast.error(data.error || "Falha ao enviar imagem.");
        return;
      }
      setCustomUrl(data.media.url);
      if (!customName.trim()) setCustomName(baseName);
      toast.success("Imagem enviada e aplicada!");
    } catch {
      toast.error("Erro ao enviar imagem.");
    } finally {
      setUploading(false);
    }
  }

  function handleAddPresetProp(preset: PresetProp) {
    const newElement: MapElement = {
      id: generateId("prop"),
      type: "PROP",
      name: preset.name,
      widthCells: preset.widthCells,
      heightCells: preset.heightCells,
      propShape: preset.propShape,
      propIcon: preset.propIcon,
      propColor: preset.propColor,
      rotation: 0,
      x: spawnPosition.x + Math.floor(Math.random() * 40 - 20),
      y: spawnPosition.y + Math.floor(Math.random() * 40 - 20),
    };

    onAddElement(newElement);
    onClose();
  }

  function handleAddCustomProp(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim()) return;

    const newElement: MapElement = {
      id: generateId("prop"),
      type: "PROP",
      name: customName.trim(),
      imageUrl: customUrl.trim() || undefined,
      widthCells: Math.max(1, customWidth),
      heightCells: Math.max(1, customHeight),
      propShape: customShape,
      propColor: "#334155",
      rotation: 0,
      x: spawnPosition.x,
      y: spawnPosition.y,
    };

    onAddElement(newElement);
    setCustomName("");
    setCustomUrl("");
    onClose();
  }

  return (
    <div className="space-y-4">
      {/* Presets Rápidos */}
      <div>
        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
          Objetos Rápidos
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PRESET_PROPS.map((prop) => (
            <button
              key={prop.id}
              type="button"
              onClick={() => handleAddPresetProp(prop)}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-zinc-900 border border-white/10 hover:border-emerald-500/50 hover:bg-zinc-800/80 text-center transition-all group cursor-pointer"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 shadow"
                style={{ backgroundColor: prop.propColor }}
              >
                <Box className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-bold text-white group-hover:text-emerald-400 line-clamp-1">
                {prop.name}
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">
                {prop.widthCells}x{prop.heightCells}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Prop Customizado */}
      <form onSubmit={handleAddCustomProp} className="p-3 rounded-xl bg-zinc-900/60 border border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-zinc-300">Objeto Customizado / Imagem Livre</h4>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] text-zinc-200 hover:text-white bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3 text-zinc-400" />}
              Upload do PC
            </button>
            <button
              type="button"
              onClick={() => setShowGallery(!showGallery)}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              {showGallery ? "Ocultar" : "Galeria"}
            </button>
          </div>
        </div>

        {showGallery && (
          <div className="p-2 rounded-xl bg-zinc-950/80 border border-white/10">
            <span className="block text-[11px] text-zinc-400 font-bold mb-1.5">
              Clique para usar uma imagem salva:
            </span>
            <GalleryMediaPicker
              campaignId={campaignId}
              selectedUrl={customUrl}
              onSelect={(url, title) => {
                setCustomUrl(url);
                if (!customName.trim() && title) setCustomName(title);
                setShowGallery(false);
              }}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Nome do objeto"
            value={customName || ""}
            onChange={(e) => setCustomName(e.target.value)}
            className="w-full bg-zinc-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            required
          />
          <input
            type="url"
            placeholder="URL da imagem (opcional)"
            value={customUrl || ""}
            onChange={(e) => setCustomUrl(e.target.value)}
            className="w-full bg-zinc-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-300">
          <label className="flex items-center gap-1.5">
            <span>Largura:</span>
            <input
              type="number"
              min={1}
              max={8}
              value={customWidth || 1}
              onChange={(e) => setCustomWidth(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-14 bg-zinc-950 border border-white/15 rounded px-2 py-1 text-center"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span>Altura:</span>
            <input
              type="number"
              min={1}
              max={8}
              value={customHeight || 1}
              onChange={(e) => setCustomHeight(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-14 bg-zinc-950 border border-white/15 rounded px-2 py-1 text-center"
            />
          </label>
          <button
            type="submit"
            className="ml-auto px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar
          </button>
        </div>
      </form>
    </div>
  );
}
