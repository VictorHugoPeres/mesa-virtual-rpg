"use client";

import Link from "next/link";
import { Users, Calendar, ChevronRight, BookOpen } from "lucide-react";
import { BrandLogo, D20Icon } from "@/components/BrandLogo";

export interface MobileCampaignItem {
  id: string;
  name: string;
  system: string;
  createdAt: string;
  pcCount: number;
}

interface MobileCampaignSelectorProps {
  campaigns: MobileCampaignItem[];
}

export function MobileCampaignSelector({ campaigns }: MobileCampaignSelectorProps) {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-zinc-100 p-4 flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="pt-6 pb-7 text-center flex flex-col items-center space-y-2">
        <BrandLogo variant="hero" size="lg" />
        <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 bg-rose-950/40 border border-rose-800/40 px-2.5 py-0.5 rounded-full inline-block mt-1">
          Portal do Jogador
        </span>
        <h1 className="text-xl font-black text-zinc-100">Selecione sua Campanha</h1>
        <p className="text-xs text-zinc-400 max-w-xs">
          Escolha sua mesa para acessar seus personagens, rolar dados e acompanhar o combate.
        </p>
      </header>

      {/* Lista de Campanhas */}
      <section className="flex-1 space-y-3 pb-8">
        <div className="px-1">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Campanhas Disponíveis ({campaigns.length})
          </span>
        </div>

        {campaigns.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#14161A] border border-[#23272F] text-center space-y-3">
            <D20Icon size={44} className="mx-auto opacity-30 text-rose-500" />
            <p className="text-sm font-medium text-zinc-300">
              Nenhuma campanha disponível ainda.
            </p>
            <p className="text-xs text-zinc-500">
              Peça ao Mestre para criar uma campanha no computador e recarregue esta página.
            </p>
          </div>
        ) : (
          campaigns.map((campaign) => {
            const formattedDate = new Date(campaign.createdAt).toLocaleDateString("pt-BR");
            return (
              <Link
                key={campaign.id}
                href={`/jogador/${campaign.id}`}
                className="block p-4 rounded-2xl bg-[#14161A] border border-[#23272F] hover:border-white/20 hover:bg-[#1A1D24] transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h2 className="font-bold text-base text-zinc-100 truncate">
                      {campaign.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                      <span className="inline-flex items-center gap-1 text-zinc-300">
                        <BookOpen className="w-3 h-3 text-zinc-500" />
                        {campaign.system || "Feiticeiros & Maldições"}
                      </span>
                      <span className="text-zinc-600">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        {formattedDate}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-500 shrink-0" />
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#23272F] flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                    <Users className="w-3.5 h-3.5 text-rose-400" />
                    {campaign.pcCount} {campaign.pcCount === 1 ? "jogador" : "jogadores"} (PC)
                  </span>
                  <span className="text-rose-400 font-semibold">Entrar →</span>
                </div>
              </Link>
            );
          })
        )}
      </section>
    </div>
  );
}
