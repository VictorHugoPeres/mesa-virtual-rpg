"use client";

import { useRef, useState, useEffect } from "react";
import { Upload, Image as ImageIcon, X, User, Skull, Camera, Crop } from "lucide-react";
import { Portal, useDialog } from "@/core/ui";
import { GalleryMediaPicker } from "@/core/map/GalleryMediaPicker";
import { AvatarCropper } from "./AvatarCropper";

interface AvatarPickerProps {
  campaignId: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  title?: string;
  variant?: "pc" | "threat";
  size?: "sm" | "md";
}

export function AvatarPicker({
  campaignId,
  value,
  onChange,
  title = "Personagem",
  variant = "pc",
  size = "md",
}: AvatarPickerProps) {
  const { toast } = useDialog();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(value || "");
  const [showGallery, setShowGallery] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropIsExternal, setCropIsExternal] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const objectUrlRef = useRef<string | null>(null);

  const dim = size === "sm" ? "w-9 h-9" : "w-12 h-12";

  const clearObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => () => clearObjectUrl(), []);

  function closeModal() {
    clearObjectUrl();
    setCropSrc(null);
    setShowGallery(false);
    setOpen(false);
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    clearObjectUrl();
    const objUrl = URL.createObjectURL(file);
    objectUrlRef.current = objUrl;
    setShowGallery(false);
    setCropIsExternal(false);
    setCropSrc(objUrl);
  }

  function handleSaveUrl() {
    const trimmed = urlInput.trim();
    setImgErr(false);
    onChange(trimmed || null);
    closeModal();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUrlInput(value || "");
          setOpen(true);
        }}
        title="Alterar avatar / imagem do token"
        className={`relative ${dim} rounded-full overflow-hidden border border-[#23272F] bg-[#0B0C0E] hover:border-rose-500/60 transition-colors cursor-pointer shrink-0 group`}
      >
        {value && !imgErr ? (
          <img
            src={value}
            alt={title}
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-500">
            {variant === "threat" ? (
              <Skull className="w-4 h-4 text-rose-400/80" />
            ) : (
              <User className="w-4 h-4 text-zinc-400" />
            )}
          </div>
        )}
        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <Camera className="w-3.5 h-3.5 text-white" />
        </div>
      </button>

      {open && (
        <Portal>
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/80"
            onClick={closeModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#23272F] bg-[#0B0C0E]">
                <h3 className="text-sm font-bold text-zinc-100">Avatar — {title}</h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-xs">
                {cropSrc ? (
                  <AvatarCropper
                    src={cropSrc}
                    campaignId={campaignId}
                    title={title}
                    isExternalUrl={cropIsExternal}
                    onCropped={(uploadedUrl) => {
                      clearObjectUrl();
                      setCropSrc(null);
                      setImgErr(false);
                      setUrlInput(uploadedUrl);
                      onChange(uploadedUrl);
                      toast.success("Avatar atualizado!");
                      closeModal();
                    }}
                    onUseOriginal={handleSaveUrl}
                    onCancel={() => {
                      clearObjectUrl();
                      setCropSrc(null);
                    }}
                  />
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-full overflow-hidden border border-[#23272F] bg-[#0B0C0E] shrink-0 flex items-center justify-center">
                        {urlInput && !imgErr ? (
                          <img src={urlInput} alt={title} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 text-zinc-500" />
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          ref={fileRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelected}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 font-semibold cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-zinc-400" />
                          Upload do PC
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowGallery((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 font-semibold cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                          {showGallery ? "Ocultar Galeria" : "Da Galeria"}
                        </button>
                        {urlInput.trim() && !imgErr && (
                          <button
                            type="button"
                            onClick={() => {
                              setCropIsExternal(/^https?:\/\//i.test(urlInput.trim()));
                              setCropSrc(urlInput.trim());
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 font-semibold cursor-pointer"
                          >
                            <Crop className="w-3.5 h-3.5 text-zinc-400" />
                            Recortar
                          </button>
                        )}
                      </div>
                    </div>

                    {showGallery && (
                      <div className="p-2 rounded-xl bg-[#0B0C0E] border border-[#23272F]">
                        <GalleryMediaPicker
                          campaignId={campaignId}
                          selectedUrl={urlInput}
                          onSelect={(url) => {
                            setImgErr(false);
                            setUrlInput(url);
                            onChange(url);
                            setShowGallery(false);
                            closeModal();
                          }}
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
                        URL da Imagem (Web ou /uploads/...)
                      </label>
                      <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => {
                          setImgErr(false);
                          setUrlInput(e.target.value);
                        }}
                        placeholder="https://exemplo.com/avatar.png"
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-zinc-100 focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#23272F]">
                      <button
                        type="button"
                        onClick={() => {
                          onChange(null);
                          closeModal();
                        }}
                        className="text-[11px] text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        Remover avatar
                      </button>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={closeModal}
                          className="px-3 py-1.5 rounded-lg border border-[#23272F] text-zinc-400 hover:text-white cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveUrl}
                          className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
