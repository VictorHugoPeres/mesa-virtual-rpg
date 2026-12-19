"use client";

import { CheckCircle2, Zap, Shield, Sparkles } from "lucide-react";
import {
  AptitudeArea,
  AttributeKey,
  FMCharacterData,
  LevelUpPlan,
  getModifier,
} from "@/systems/feiticeiros-e-maldicoes";
import { LevelUpHpSection } from "./LevelUpHpSection";
import { LevelUpExtraChoices } from "./LevelUpExtraChoices";
import { LevelUpAbilityPicker } from "./LevelUpAbilityPicker";
import { LevelUpAptitudePicker } from "./LevelUpAptitudePicker";

interface LevelUpStep2GainsProps {
  data: FMCharacterData;
  plan: LevelUpPlan;
  hpMode: "fixed" | "rolled";
  onChangeHpMode: (mode: "fixed" | "rolled") => void;
  rolledHpValue: number | undefined;
  onChangeRolledHp: (val: number | undefined) => void;
  attributeIncreases: Partial<Record<AttributeKey, number>>;
  onChangeAttributes: (next: Partial<Record<AttributeKey, number>>) => void;
  abilityMode: "class" | "talent";
  onChangeAbilityMode: (mode: "class" | "talent") => void;
  chosenAbility: { name: string; description: string } | undefined;
  onSelectAbility: (item: { name: string; description: string } | undefined) => void;
  aptitudeLevelIncreases: Partial<Record<"aura" | "control" | "barrier" | "domain" | "rct", number>>;
  onChangeAptitudeLevels: (next: Partial<Record<"aura" | "control" | "barrier" | "domain" | "rct", number>>) => void;
  chosenAptitude: { name: string; category: AptitudeArea; description: string } | undefined;
  onSelectAptitude: (apt: { name: string; category: AptitudeArea; description: string } | undefined) => void;
  masterSkillName: string;
  onChangeMasterSkill: (skill: string) => void;
  ignorePrereqs: boolean;
  onToggleIgnorePrereqs: (val: boolean) => void;
}

export function LevelUpStep2Gains(props: LevelUpStep2GainsProps) {
  const { data, plan, attributeIncreases } = props;
  const conAfter = (data.attributes.CON ?? 10) + (attributeIncreases.CON ?? 0);
  const conModAfter = getModifier(conAfter);

  return (
    <div className="space-y-4">
      {/* PV */}
      <LevelUpHpSection
        plan={plan}
        conModAfter={conModAfter}
        hpMode={props.hpMode}
        onChangeHpMode={props.onChangeHpMode}
        rolledHpValue={props.rolledHpValue}
        onChangeRolledHp={props.onChangeRolledHp}
      />

      {/* Ganhos Automáticos */}
      <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Ganhos Automáticos — Nível {plan.targetLevel}
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
          <div className="p-2 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <span className="text-zinc-500 block text-[10px]">{plan.isStamina ? "Estamina" : "Energia (PE)"}</span>
            <span className="text-sky-400 font-bold flex items-center gap-1">
              <Zap className="w-3 h-3" /> +{plan.peGain}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <span className="text-zinc-500 block text-[10px]">Bônus Trein. (BT)</span>
            <span className="text-zinc-200 font-bold">
              +{plan.btBefore}{plan.btAfter !== plan.btBefore ? ` → +${plan.btAfter}` : ""}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <span className="text-zinc-500 block text-[10px]">⌊Nível/2⌋</span>
            <span className="text-zinc-200 font-bold flex items-center gap-1">
              <Shield className="w-3 h-3 text-zinc-400" /> +{plan.halfLevelBefore}
              {plan.halfLevelAfter !== plan.halfLevelBefore ? ` → +${plan.halfLevelAfter}` : ""}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-[#0B0C0E] border border-[#23272F]">
            <span className="text-zinc-500 block text-[10px]">Dado de Vida</span>
            <span className="text-zinc-200 font-bold">+1 {plan.hpDie}</span>
          </div>
        </div>

        {(plan.autoAbilitiesUnlocked.length > 0 || plan.originGains.length > 0) && (
          <div className="pt-2 border-t border-[#23272F] space-y-1.5">
            {plan.autoAbilitiesUnlocked.map((ab) => (
              <p key={ab.name} className="text-[11px] text-zinc-300 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-zinc-100">{ab.name}:</strong> {ab.description}
                </span>
              </p>
            ))}
            {plan.originGains.map((og) => (
              <p key={og.label} className="text-[11px] text-zinc-300 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-zinc-100">Origem ({og.label}):</strong> {og.description}
                </span>
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Atributos, Mestre Nv10 e Destaques */}
      <LevelUpExtraChoices
        data={data}
        plan={plan}
        attributeIncreases={attributeIncreases}
        onChangeAttributes={props.onChangeAttributes}
        masterSkillName={props.masterSkillName}
        onChangeMasterSkill={props.onChangeMasterSkill}
      />

      {/* Habilidade de Especialização ou Talento */}
      {plan.grantsClassAbilityOrTalent ? (
        <LevelUpAbilityPicker
          data={data}
          specialization={plan.specialization}
          targetLevel={plan.targetLevel}
          targetClassLevel={plan.targetClassLevel}
          mode={props.abilityMode}
          onChangeMode={props.onChangeAbilityMode}
          selectedName={props.chosenAbility?.name ?? ""}
          onSelect={props.onSelectAbility}
          ignorePrereqs={props.ignorePrereqs}
          onToggleIgnorePrereqs={props.onToggleIgnorePrereqs}
        />
      ) : (
        <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-xs text-zinc-400">
          Multiclasse (entrada no Nível 1 de {plan.specialization}): você recebe apenas a Habilidade Base da classe, sem escolha de habilidade extra neste nível (p. 47).
        </div>
      )}

      {/* Níveis de Aptidão + 1 Aptidão Amaldiçoada */}
      {plan.grantsCursedAptitude && (
        <LevelUpAptitudePicker
          data={data}
          targetLevel={plan.targetLevel}
          aptitudeLevelPoints={plan.aptitudeLevelPoints}
          aptitudeLevelIncreases={props.aptitudeLevelIncreases}
          onChangeLevelIncreases={props.onChangeAptitudeLevels}
          chosenAptitude={props.chosenAptitude}
          onSelectAptitude={props.onSelectAptitude}
          ignorePrereqs={props.ignorePrereqs}
        />
      )}
    </div>
  );
}
