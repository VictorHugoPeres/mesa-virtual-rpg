"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Heart, Activity, Sparkles, ChevronRight, ArrowLeft } from "lucide-react";
import { getSystem } from "@/core/systems-registry";
import { BrandLogo } from "@/components/BrandLogo";

interface PCItem {
  id: string;
  name: string;
  type: string;
  avatarUrl?: string | null;
  data: string;
}

interface MobileCharacterSelectorProps {
  campaignId: string;
  campaignName: string;
  systemId?: string;
  characters: PCItem[];
}

export function MobileCharacterSelector({
  campaignId,
  campaignName,
  systemId,
  characters,
}: MobileCharacterSelectorProps) {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const system = getSystem(systemId);
  const WizardModal = system.components.CharacterWizard;

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-zinc-100 p-4 flex flex-col max-w-lg mx-auto">
      {/* Navegação para Seleção de Campanhas */}
      <div className="pt-1">
        <Link
          href="/jogador"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-zinc-400" />
          Campanhas
        </Link>
      </div>

      {/* Header */}
      <div className="pt-3 pb-6 text-center flex flex-col items-center space-y-1">
        <BrandLogo variant="full" size="md" className="mb-1" />
        <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 bg-rose-950/40 border border-rose-800/40 px-2.5 py-0.5 rounded-full inline-block">
          Portal do Jogador
        </span>
        <h1 className="text-xl font-black text-zinc-100">{campaignName}</h1>
        <p className="text-xs text-zinc-400">
          Selecione seu personagem para acessar sua ficha e rolar dados.
        </p>
      </div>

      {/* Lista de Personagens */}
      <div className="flex-1 space-y-3 pb-6">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Personagens da Campanha ({characters.length})
          </span>
        </div>

        {characters.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#14161A] border border-[#23272F] text-center space-y-3">
            <User className="w-10 h-10 text-zinc-500 mx-auto opacity-40" />
            <p className="text-xs text-zinc-400">
              Nenhum personagem de jogador criado ainda nesta campanha.
            </p>
          </div>
        ) : (
          characters.map((char) => {
            let summary = null;
            try {
              const parsed = system.adapters.parseCharacter(char.data);
              summary = system.adapters.extractCardSummary?.(parsed) ?? null;
            } catch {
              summary = null;
            }

            const res1 = summary?.resources?.[0];
            const res2 = summary?.resources?.[1];

            return (
              <Link
                key={char.id}
                href={`/jogador/${campaignId}/${char.id}`}
                className="block p-4 rounded-2xl bg-[#14161A] border border-[#23272F] hover:border-white/20 hover:bg-[#1A1D24] transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-rose-600/10 border border-rose-500/20 flex items-center justify-center text-rose-400 font-black text-base shrink-0 overflow-hidden">
                      {char.avatarUrl && !imgErrors[char.id] ? (
                        <img
                          src={char.avatarUrl}
                          alt={char.name}
                          onError={() => setImgErrors((prev) => ({ ...prev, [char.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        char.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-zinc-100 leading-tight truncate">
                        {char.name}
                      </h3>
                      {summary?.subtitle && (
                        <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                          {summary.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400 shrink-0" />
                </div>

                {/* Mini Stats Bar */}
                {(res1 || res2) && (
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-[#23272F] text-[11px]">
                    {res1 && (
                      <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
                        <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>{res1.label}: {res1.current}/{res1.max}</span>
                      </div>
                    )}
                    {res2 && (
                      <div className="flex items-center gap-1.5 text-sky-300 font-semibold">
                        <Activity className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span>{res2.label}: {res2.current}/{res2.max}</span>
                      </div>
                    )}
                  </div>
                )}
              </Link>
            );
          })
        )}
      </div>

      {/* Botão Criar Novo Personagem (se o sistema fornecer Criador Guiado) */}
      {WizardModal && (
        <div className="pt-2 pb-4">
          <button
            type="button"
            onClick={() => setIsWizardOpen(true)}
            className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Criar Novo Personagem (Guiado)
          </button>
        </div>
      )}

      {/* Renderizado apenas quando aberto */}
      {WizardModal && isWizardOpen && (
        <WizardModal
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          campaignId={campaignId}
          redirectPrefix={`/jogador/${campaignId}`}
        />
      )}
    </div>
  );
}
