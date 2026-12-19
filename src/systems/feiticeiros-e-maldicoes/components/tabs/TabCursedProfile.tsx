"use client";

import { FMCharacterData, getFullDescriptionByName } from "@/systems/feiticeiros-e-maldicoes";
import { TechniqueDetails } from "./cursed/TechniqueDetails";
import { AptitudesTracker } from "./cursed/AptitudesTracker";
import { SpellsList } from "./cursed/SpellsList";
import { DomainExpansionCard } from "./cursed/DomainExpansionCard";

interface TabCursedProfileProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
  characterName?: string;
  characterId?: string;
  campaignId?: string;
}

export function TabCursedProfile({
  data,
  onChange,
  characterName,
  characterId,
  campaignId,
}: TabCursedProfileProps) {
  const isRestringido = data.origin === "Restringido" || data.specialization === "Restringido";

  return (
    <div className="space-y-6">
      {/* 1. Técnica Amaldiçoada ou Estilo Marcial */}
      <TechniqueDetails
        data={data}
        onChange={onChange}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      {/* 2. Níveis de Aptidão Amaldiçoada (0 a 5) - Oculto para Restringido Celestial */}
      {!isRestringido && (
        <AptitudesTracker data={data} onChange={onChange} />
      )}

      {/* 2.5 Aptidões Amaldiçoadas Aprendidas */}
      {!isRestringido && data.learnedAptitudes && data.learnedAptitudes.length > 0 && (
        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Aptidões Amaldiçoadas Aprendidas ({data.learnedAptitudes.length})
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {data.learnedAptitudes.map((apt, idx) => {
              const fullText = getFullDescriptionByName(apt.name) || apt.description;
              return (
                <div
                  key={`${apt.name}-${idx}`}
                  className="p-3 rounded-lg bg-[#0B0C0E] border border-[#23272F] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-100">{apt.name}</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-300">
                      {apt.category}
                    </span>
                  </div>
                  {fullText && (
                    <p className="text-[11px] text-zinc-300 whitespace-pre-line leading-relaxed">{fullText}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Feitiços & Liberações ou Arsenal Marcial */}
      <SpellsList
        data={data}
        onChange={onChange}
        characterName={characterName}
        characterId={characterId}
        campaignId={campaignId}
      />

      {/* 4. Expansão de Domínio - Oculto para Restringido Celestial */}
      {!isRestringido && (
        <DomainExpansionCard data={data} onChange={onChange} />
      )}
    </div>
  );
}
