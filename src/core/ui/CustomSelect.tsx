"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { Portal } from "./Portal";

export interface CustomSelectOption<T extends string | number = string> {
  value: T;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

interface CustomSelectProps<T extends string | number = string> {
  value: T;
  options: CustomSelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  title?: string;
  className?: string;
  disabled?: boolean;
}

export function CustomSelect<T extends string | number = string>({
  value,
  options,
  onChange,
  placeholder = "Selecione...",
  title,
  className = "",
  disabled = false,
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; openUp: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 220 && rect.top > spaceBelow;
    setPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 220) - 8)),
      width: Math.max(rect.width, 200),
      openUp,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, updatePosition]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0B0C0E] border border-[#23272F] hover:border-white/20 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-w-0 ${className}`}
      >
        <span className="truncate text-left">
          {selected ? (
            <>
              <span className="text-zinc-100">{selected.label}</span>
              {selected.sublabel && (
                <span className="text-zinc-400 font-normal ml-1">{selected.sublabel}</span>
              )}
            </>
          ) : (
            <span className="text-zinc-400">{placeholder}</span>
          )}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
      </button>

      {isOpen && (
        <Portal>
          {/* Mobile: bottom-sheet / painel central limpo sem backdrop-blur */}
          <div
            className="fixed inset-0 z-[90] bg-black/65 sm:bg-transparent flex items-end sm:block justify-center p-2 sm:p-0"
            onClick={() => setIsOpen(false)}
          >
            <div
              ref={menuRef}
              onClick={(e) => e.stopPropagation()}
              style={
                pos && typeof window !== "undefined" && window.innerWidth >= 640
                  ? {
                      position: "fixed",
                      top: pos.openUp ? undefined : pos.top,
                      bottom: pos.openUp ? window.innerHeight - pos.top : undefined,
                      left: pos.left,
                      minWidth: pos.width,
                      maxWidth: "min(340px, calc(100vw - 16px))",
                    }
                  : undefined
              }
              className="w-full sm:w-auto rounded-2xl sm:rounded-xl bg-[#14161A] border border-[#23272F] shadow-2xl overflow-hidden flex flex-col max-h-[60dvh] sm:max-h-64"
            >
              {title && (
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#23272F] bg-[#0B0C0E] sm:hidden">
                  <span className="text-xs font-bold text-zinc-200">{title}</span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="overflow-y-auto p-1.5 space-y-1">
                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => {
                        if (opt.disabled) return;
                        onChange(opt.value);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 sm:py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isSelected
                          ? "bg-[#1A1D24] border border-rose-500/60 text-white font-semibold"
                          : "bg-[#0B0C0E] hover:bg-[#1A1D24] border border-transparent text-zinc-200"
                      }`}
                    >
                      <span className="truncate">
                        <span>{opt.label}</span>
                        {opt.sublabel && (
                          <span className="text-[11px] text-zinc-400 font-normal ml-1.5">
                            {opt.sublabel}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
