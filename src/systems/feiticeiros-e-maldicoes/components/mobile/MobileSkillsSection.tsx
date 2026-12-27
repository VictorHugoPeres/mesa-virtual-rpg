"use client";

import {
  FMCharacterData,
  getSkillBonus,
  SKILLS_LIST,
  SkillDef,
} from "@/systems/feiticeiros-e-maldicoes";
import { useDice } from "@/core/dice/DiceContext";

interface MobileSkillsSectionProps {
  sheet: FMCharacterData;
  characterName: string;
  characterId: string;
  campaignId: string;
}

export function MobileSkillsSection({
  sheet,
  characterName,
  characterId,
  campaignId,
}: MobileSkillsSectionProps) {
  const { openRoller } = useDice();

  // Perícias treinadas + subcategorias de Ofício configuradas
  const customCrafts = Object.keys(sheet.skills || {})
    .filter(
      (k) =>
        (k.startsWith("Ofício:") || k.startsWith("Ofício (")) &&
        sheet.skills[k]?.trained &&
        !SKILLS_LIST.some((s) => s.name === k)
    )
    .map((name) => ({
      name,
      attribute: "INT" as const,
      requiresTraining: true,
      isSavingThrow: false,
    }));

  const trainedList = [
    ...SKILLS_LIST.filter((s: SkillDef) => sheet.skills[s.name]?.trained),
    ...customCrafts,
  ];

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
        Perícias & TRs Treinados ({trainedList.length})
      </span>
      {trainedList.length === 0 ? (
        <p className="text-xs text-zinc-500 italic p-3 rounded-xl bg-[#14161A] border border-[#23272F]">
          Nenhuma perícia ou TR marcado como treinado na ficha.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2 text-xs">
          {trainedList.map((skill) => {
            const attrVal = sheet.attributes[skill.attribute] ?? 10;
            const skillData = sheet.skills[skill.name];
            const bonus = getSkillBonus(
              attrVal,
              sheet.level,
              skillData?.trained ?? false,
              skillData?.expert ?? false,
              skillData?.otherBonus ?? 0,
              { attributeKey: skill.attribute, origin: sheet.origin }
            );
            const bonusStr = bonus >= 0 ? `+${bonus}` : `${bonus}`;

            return (
              <button
                key={skill.name}
                type="button"
                onClick={() =>
                  openRoller({
                    label: `Perícia: ${skill.name} (${skill.attribute})`,
                    modifier: bonus,
                    defaultDice: "1d20",
                    roller: characterName,
                    characterId,
                    campaignId,
                  })
                }
                className="p-2.5 rounded-xl bg-[#14161A] border border-[#23272F] hover:border-zinc-500 text-left flex items-center justify-between cursor-pointer transition-colors shadow-xs"
              >
                <div className="truncate mr-1">
                  <span className="font-semibold block truncate text-zinc-200">
                    {skill.name}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {skill.attribute}
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  {bonusStr}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
