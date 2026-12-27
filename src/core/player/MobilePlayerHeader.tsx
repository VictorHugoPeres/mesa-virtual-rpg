"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSystem } from "@/core/systems-registry";
import { BrandLogo } from "@/components/BrandLogo";
import { AvatarPicker } from "@/components/AvatarPicker";

interface MobilePlayerHeaderProps {
  campaignId: string;
  systemId?: string;
  characterName: string;
  avatarUrl?: string | null;
  onAvatarChange?: (url: string | null) => void;
  sheet: unknown;
}

export function MobilePlayerHeader({
  campaignId,
  systemId,
  characterName,
  avatarUrl,
  onAvatarChange,
  sheet,
}: MobilePlayerHeaderProps) {
  const summary = getSystem(systemId).adapters.extractCardSummary?.(sheet);

  return (
    <header className="sticky top-0 z-30 bg-[#0B0C0E] border-b border-[#23272F] px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href={`/jogador/${campaignId}`}
          className="p-1.5 rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-300 hover:text-white transition-colors flex items-center gap-1 shrink-0"
          title="Trocar Personagem"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <BrandLogo variant="compact" size="sm" />
        </Link>
        {onAvatarChange && (
          <AvatarPicker
            campaignId={campaignId}
            value={avatarUrl}
            onChange={onAvatarChange}
            title={characterName}
            size="sm"
          />
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-black text-zinc-100 leading-tight truncate max-w-[190px]">
            {characterName}
          </h2>
          {summary?.subtitle && (
            <div className="text-[10px] text-zinc-400 truncate max-w-[190px]">
              {summary.subtitle}
            </div>
          )}
        </div>
      </div>

      {summary?.grade && (
        <div className="text-right shrink-0">
          <span className="text-[10px] uppercase font-bold text-zinc-300 bg-[#14161A] border border-[#23272F] px-2 py-0.5 rounded-full inline-block">
            {summary.grade}
          </span>
        </div>
      )}
    </header>
  );
}
