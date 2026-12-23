"use client";

import {
  FMCharacterData,
  calcSpellDC,
  getModifier,
  getProficiencyBonus,
} from "@/systems/feiticeiros-e-maldicoes";

interface PrintCursedProfileProps {
  data: FMCharacterData;
}

const APTITUDE_LABELS: { key: keyof FMCharacterData["cursedProfile"]["aptitudes"]; label: string }[] = [
  { key: "aura", label: "Aura" },
  { key: "control", label: "Controle" },
  { key: "domain", label: "Domínio" },
  { key: "barrier", label: "Barreira" },
  { key: "rct", label: "Energia Reversa" },
];

export function PrintCursedProfile({ data }: PrintCursedProfileProps) {
  const isRestricted = data.origin === "Restringido" || data.specialization === "Restringido";
  const cp = data.cursedProfile;
  const attrKey = (cp.techniqueAttribute || "INT") as keyof typeof data.attributes;
  const attrVal = data.attributes[attrKey] ?? 10;
  const bt = getProficiencyBonus(data.level);
  const halfLevel = Math.floor(data.level / 2);
  const mod = getModifier(attrVal);
  const computedDC = calcSpellDC(data.level, attrVal);
  const hasDomain = Boolean(cp.domainExpansion?.name?.trim() || cp.domainExpansion?.description?.trim());

  if (!cp.techniqueName && !cp.techniqueDesc && cp.spells.length === 0 && !hasDomain) {
    return null;
  }

  return (
    <section className="space-y-2.5 break-before-page">
      <div className="border-b-2 border-zinc-900 pb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900">
          {isRestricted ? "Estilo & Técnicas Marciais" : "Perfil Amaldiçoado"}
        </h2>
        <span className="text-[10px] font-bold text-zinc-700">
          {cp.techniqueName || "Sem técnica definida"}
        </span>
      </div>

      {/* Cabeçalho Técnico */}
      <div className="break-inside-avoid grid grid-cols-3 gap-2 text-center text-[10px]">
        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Atributo Chave</div>
          <div className="font-black text-sm text-zinc-900">
            {cp.techniqueAttribute === "DEX" ? "DES" : cp.techniqueAttribute} ({mod >= 0 ? `+${mod}` : mod})
          </div>
        </div>
        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">CD da Técnica</div>
          <div className="font-black text-sm text-zinc-900">{computedDC}</div>
          <div className="text-[8px] text-zinc-500">
            10 + {halfLevel} (⌊Nív/2⌋) + {bt} BT + {mod} Mod
          </div>
        </div>
        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Acerto Amaldiçoado</div>
          <div className="font-black text-sm text-zinc-900">
            {cp.techniqueAttack >= 0 ? `+${cp.techniqueAttack}` : cp.techniqueAttack}
          </div>
        </div>
      </div>

      {cp.techniqueDesc && (
        <div className="break-inside-avoid border border-zinc-300 rounded p-2 text-[9.5px]">
          <div className="font-bold uppercase text-[8.5px] text-zinc-600 mb-0.5">
            Funcionamento Básico
          </div>
          <p className="text-zinc-800 whitespace-pre-line leading-snug">{cp.techniqueDesc}</p>
        </div>
      )}

      {/* 5 Níveis de Aptidão */}
      {!isRestricted && (
        <div className="break-inside-avoid grid grid-cols-5 gap-1.5 text-center">
          {APTITUDE_LABELS.map((apt) => {
            const val = cp.aptitudes?.[apt.key] ?? 0;
            return (
              <div key={apt.key} className="border border-zinc-300 rounded py-1 px-1">
                <div className="text-[8px] font-bold uppercase text-zinc-600">{apt.label}</div>
                <div className="text-xs font-black text-zinc-900 mt-0.5">{val} / 5</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Feitiços / Técnicas Marciais */}
      {cp.spells.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-[10.5px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-300 pb-0.5">
            {isRestricted ? "Técnicas Marciais" : "Feitiços & Extensões"} ({cp.spells.length})
          </h3>
          {cp.spells.map((sp, i) => (
            <div
              key={sp.id || i}
              className="break-inside-avoid border border-zinc-300 rounded p-1.5 text-[9.5px]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-bold text-zinc-900">
                  {sp.name}{" "}
                  <span className="text-[8px] font-semibold text-zinc-600 uppercase">
                    (Nv. {sp.level})
                  </span>
                </div>
                <div className="text-[8.5px] font-mono text-zinc-700 shrink-0">
                  {sp.peCost} {isRestricted ? "EST" : "PE"} • {sp.action} • {sp.range}
                  {sp.duration ? ` • ${sp.duration}` : ""}
                </div>
              </div>
              {sp.effect && (
                <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug mt-0.5">
                  {sp.effect}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Expansão de Domínio */}
      {hasDomain && (
        <div className="break-inside-avoid border-2 border-zinc-800 rounded p-2 text-[9.5px]">
          <div className="flex items-baseline justify-between gap-2 border-b border-zinc-300 pb-1 mb-1">
            <div className="font-black uppercase text-zinc-900">
              Expansão de Domínio: {cp.domainExpansion.name || "Sem Nome"}
            </div>
            <div className="text-[8.5px] font-mono font-bold text-zinc-700 shrink-0">
              {cp.domainExpansion.type} • {cp.domainExpansion.cost} PE
            </div>
          </div>
          {cp.domainExpansion.description && (
            <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug">
              {cp.domainExpansion.description}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
