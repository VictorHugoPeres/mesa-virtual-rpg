"use client";

import {
  FMCharacterData,
  SKILLS_LIST,
  getFullDescriptionByName,
  getSkillBonus,
  type AttributeKey,
} from "@/systems/feiticeiros-e-maldicoes";

interface PrintSkillsAndWeaponsProps {
  data: FMCharacterData;
}

function fmtBonus(n: number) {
  return n >= 0 ? `+${n}` : `${n}`;
}

export function PrintSkillsAndWeapons({ data }: PrintSkillsAndWeaponsProps) {
  const customCrafts = Object.keys(data.skills || {})
    .filter((k) => k.startsWith("Ofício ("))
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((name) => ({
      name,
      attribute: "INT" as AttributeKey,
      requiresTraining: true,
      isSavingThrow: false,
      isCraft: true,
    }));

  const allSkills = [
    ...SKILLS_LIST.filter((s) => s.name !== "Ofício").map((s) => ({
      ...s,
      isCraft: false,
    })),
    ...customCrafts,
  ];

  const talents = data.talents ?? [];
  const learnedAptitudes = data.learnedAptitudes ?? [];

  return (
    <div className="space-y-3">
      {/* Perícias, TRs & Ofícios (3 colunas) */}
      <section className="break-inside-avoid border border-zinc-300 rounded p-2">
        <div className="flex items-center justify-between border-b border-zinc-300 pb-1 mb-1.5">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900">
            Perícias, Testes de Resistência (TR) & Ofícios
          </h2>
          <span className="text-[9px] text-zinc-600 font-semibold">
            ○ Sem treino • ● Treinado • ★ Mestre • TR = Resistência • OF = Ofício
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-3 gap-y-0.5 text-[9.5px]">
          {allSkills.map((sk) => {
            const state = data.skills?.[sk.name] ?? {
              trained: false,
              expert: false,
              otherBonus: 0,
            };
            const bonus = getSkillBonus(
              data.attributes[sk.attribute] ?? 10,
              data.level,
              state.trained,
              state.expert,
              state.otherBonus,
              { attributeKey: sk.attribute, origin: data.origin }
            );
            const marker = state.expert ? "★" : state.trained ? "●" : "○";
            const attrLabel = sk.attribute === "DEX" ? "DES" : sk.attribute;

            return (
              <div
                key={sk.name}
                className="flex items-center justify-between gap-1 border-b border-zinc-100 py-0.5"
              >
                <div className="flex items-center gap-1 min-w-0">
                  <span className="font-bold text-zinc-900 shrink-0 w-3 text-center">
                    {marker}
                  </span>
                  <span className="truncate font-medium text-zinc-800">{sk.name}</span>
                  {sk.isSavingThrow && (
                    <span className="text-[7.5px] font-bold uppercase px-1 rounded border border-zinc-400 text-zinc-700 shrink-0">
                      TR
                    </span>
                  )}
                  {sk.isCraft && (
                    <span className="text-[7.5px] font-bold uppercase px-1 rounded border border-zinc-400 text-zinc-700 shrink-0">
                      OF
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0 font-mono">
                  <span className="text-[8px] text-zinc-500">{attrLabel}</span>
                  <span className="font-bold text-zinc-900 w-6 text-right">
                    {fmtBonus(bonus)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Armas & Ataques */}
      <section className="break-inside-avoid border border-zinc-300 rounded p-2">
        <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-300 pb-1 mb-1.5">
          Armas & Ataques
        </h2>
        {data.weapons.length === 0 ? (
          <p className="text-[9.5px] text-zinc-500 italic">Nenhuma arma registrada.</p>
        ) : (
          <table className="w-full text-[9.5px] border-collapse">
            <thead>
              <tr className="text-left border-b border-zinc-300 text-zinc-600 uppercase text-[8.5px]">
                <th className="py-0.5 pr-2">Arma</th>
                <th className="py-0.5 px-1 text-center">Acerto</th>
                <th className="py-0.5 px-1 text-center">Dano</th>
                <th className="py-0.5 px-1 text-center">Crítico</th>
                <th className="py-0.5 px-1">Tipo</th>
                <th className="py-0.5 pl-1">Alcance</th>
              </tr>
            </thead>
            <tbody>
              {data.weapons.map((w, i) => (
                <tr key={i} className="border-b border-zinc-100">
                  <td className="py-1 pr-2 font-bold text-zinc-900">{w.name}</td>
                  <td className="py-1 px-1 text-center font-mono font-bold">
                    {fmtBonus(w.attackBonus ?? 0)}
                  </td>
                  <td className="py-1 px-1 text-center font-mono">{w.damage}</td>
                  <td className="py-1 px-1 text-center font-mono">{w.critical || "20"}</td>
                  <td className="py-1 px-1 text-zinc-700">{w.damageType || "—"}</td>
                  <td className="py-1 pl-1 text-zinc-700">{w.range || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Habilidades de Especialização, Talentos & Aptidões */}
      {(data.features.length > 0 || talents.length > 0 || learnedAptitudes.length > 0) && (
        <section className="space-y-2">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5">
            Habilidades de Especialização, Talentos & Aptidões Aprendidas
          </h2>
          <div className="space-y-1.5">
            {data.features.map((feat, idx) => {
              const fullDesc = getFullDescriptionByName(feat.name) || feat.description;
              return (
                <div
                  key={feat.id || idx}
                  className="break-inside-avoid border border-zinc-300 rounded p-1.5 text-[9.5px]"
                >
                  <div className="flex items-baseline justify-between gap-2 font-bold text-zinc-900">
                    <span>{feat.name}</span>
                    {feat.cost && feat.cost.trim() && feat.cost.trim() !== "-" && feat.cost.trim() !== "—" && (
                      <span className="text-[8.5px] font-mono text-zinc-600 shrink-0">
                        {feat.cost.trim()}
                      </span>
                    )}
                  </div>
                  {fullDesc && (
                    <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug mt-0.5">
                      {fullDesc}
                    </p>
                  )}
                </div>
              );
            })}

            {talents.map((t, idx) => {
              const fullDesc = getFullDescriptionByName(t.name) || t.description;
              return (
                <div
                  key={`tal-${idx}`}
                  className="break-inside-avoid border border-zinc-300 rounded p-1.5 text-[9.5px]"
                >
                  <div className="flex items-baseline justify-between gap-2 font-bold text-zinc-900">
                    <span>{t.name}</span>
                    <span className="text-[8px] uppercase px-1 border border-zinc-400 rounded text-zinc-600 shrink-0">
                      Talento
                    </span>
                  </div>
                  {fullDesc && (
                    <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug mt-0.5">
                      {fullDesc}
                    </p>
                  )}
                </div>
              );
            })}

            {learnedAptitudes.map((apt, idx) => {
              const fullDesc = getFullDescriptionByName(apt.name) || apt.description;
              return (
                <div
                  key={`apt-${idx}`}
                  className="break-inside-avoid border border-zinc-300 rounded p-1.5 text-[9.5px]"
                >
                  <div className="flex items-baseline justify-between gap-2 font-bold text-zinc-900">
                    <span>{apt.name}</span>
                    <span className="text-[8px] uppercase px-1 border border-zinc-400 rounded text-zinc-600 shrink-0">
                      Aptidão • {apt.category}
                    </span>
                  </div>
                  {fullDesc && (
                    <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug mt-0.5">
                      {fullDesc}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
