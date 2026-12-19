import type { AttributeKey } from "../../constants";
import { calcAttention, calcDefense, calcSpellDC, getModifier, getProficiencyBonus } from "../../formulas";
import type { FMCharacterData } from "../../schemas";
import { getEffectiveClassLevels, getLevelUpPlan } from "./levelUpEngine";
import { getFullDescriptionByName } from "./descriptions";
import type { AptitudeKey, LevelUpChoiceInput } from "./types";

export interface ApplyLevelUpResult {
  updated: FMCharacterData;
  hpGained: number;
  peGained: number;
  convertedAptitudePoints: number;
  summary: string;
}

/**
 * Aplica de forma pura um pacote de escolhas de Subir de Nível à ficha FMCharacterData,
 * recalculando BT, ⌊Nível/2⌋, PV/PE (incluindo recálculo retroativo de CON),
 * Dados de Vida, Integridade da Alma, CD de Técnicas, Atenção e históricos.
 */
export function applyLevelUp(
  character: FMCharacterData,
  input: LevelUpChoiceInput
): ApplyLevelUpResult {
  const plan = getLevelUpPlan(character, input.specialization, input.targetLevel);
  const oldConMod = getModifier(character.attributes["CON"] ?? 10);

  // Clona estrutura principal de forma imutável
  const updated: FMCharacterData = {
    ...character,
    level: input.targetLevel,
    attributes: { ...character.attributes },
    hp: { ...character.hp },
    energy: { ...character.energy },
    integrity: { ...character.integrity },
    defense: { ...character.defense },
    hitDice: { ...character.hitDice },
    skills: Object.fromEntries(
      Object.entries(character.skills ?? {}).map(([k, v]) => [k, { ...v }])
    ),
    features: [...(character.features ?? [])],
    talents: [...(character.talents ?? [])],
    learnedAptitudes: [...(character.learnedAptitudes ?? [])],
    levelHistory: [...(character.levelHistory ?? [])],
    cursedProfile: {
      ...character.cursedProfile,
      aptitudes: { ...character.cursedProfile.aptitudes },
    },
  };

  // 1. Atualiza classLevels (suporte a multiclasse)
  const classLevels = getEffectiveClassLevels(character);
  classLevels[input.specialization] = (classLevels[input.specialization] ?? 0) + 1;
  updated.classLevels = classLevels;

  // 2. Incremento de atributos
  if (input.attributeIncreases) {
    for (const [attr, delta] of Object.entries(input.attributeIncreases)) {
      if (!delta) continue;
      const key = attr as AttributeKey;
      updated.attributes[key] = (updated.attributes[key] ?? 10) + delta;
    }
  }

  // 3. Cálculo de PV (Fixo ou Rolado + Mod. CON + Clã Kamo + retroativo de CON)
  const newConMod = getModifier(updated.attributes["CON"] ?? 10);
  const conDiff = newConMod - oldConMod;
  const baseHpGain =
    input.hpMode === "rolled" && typeof input.rolledHpValue === "number"
      ? Math.max(1, input.rolledHpValue)
      : plan.hpFixedGain;

  let hpGained = baseHpGain + newConMod;
  if (plan.hpKamoBonus) hpGained += 1;
  if (plan.hpLevel10ConBonus) hpGained += Math.max(0, newConMod);
  // Recálculo retroativo caso CON tenha subido
  if (conDiff !== 0) {
    hpGained += conDiff * plan.currentLevel;
  }
  hpGained = Math.max(1, hpGained);

  updated.hp.max = Math.max(1, (updated.hp.max ?? 0) + hpGained);
  updated.hp.current = Math.min(updated.hp.max, (updated.hp.current ?? 0) + hpGained);

  // 4. Cálculo de PE / Estamina
  let peGained = plan.peGain;
  if (plan.isNewMulticlassEntry && input.keyAttributeForPE) {
    peGained += Math.max(0, getModifier(updated.attributes[input.keyAttributeForPE] ?? 10));
  }
  updated.energy.max = Math.max(0, (updated.energy.max ?? 0) + peGained);
  updated.energy.current = Math.min(updated.energy.max, (updated.energy.current ?? 0) + peGained);

  // 5. Dados de Vida e Integridade da Alma
  updated.hitDice.total = Math.max(input.targetLevel, (updated.hitDice.total ?? plan.currentLevel) + 1);
  if (updated.integrity.max < updated.hp.max) {
    updated.integrity.max += hpGained;
    updated.integrity.current = Math.min(updated.integrity.max, updated.integrity.current + hpGained);
  }

  const makeFeature = (name: string, description: string, prefix: string) => ({
    id: `${prefix}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    name,
    current: 0,
    max: 0,
    cost: "",
    description,
  });

  // 6. Habilidades base automáticas desbloqueadas neste nível
  for (const auto of plan.autoAbilitiesUnlocked) {
    const exists = updated.features.some((f) => f.name.toLowerCase() === auto.name.toLowerCase());
    if (!exists) {
      updated.features.push(makeFeature(auto.name, auto.description, "cls"));
    }
  }

  // 7. Habilidade escolhida OU Talento (salva sempre a descrição completa)
  if (input.chosenClassAbility) {
    const full = getFullDescriptionByName(input.chosenClassAbility.name) || input.chosenClassAbility.description;
    updated.features.push(makeFeature(input.chosenClassAbility.name, full, "cls"));
  }
  if (input.chosenTalent) {
    const full = getFullDescriptionByName(input.chosenTalent.name) || input.chosenTalent.description;
    updated.talents!.push({
      name: input.chosenTalent.name,
      description: full,
    });
    updated.features.push(makeFeature(input.chosenTalent.name, full, "tal"));
  }

  // 8. Níveis de Aptidão (teto 5; excedente vira Aptidão gratuita p. 366)
  let convertedAptitudePoints = 0;
  if (input.aptitudeLevelIncreases) {
    const apts = updated.cursedProfile.aptitudes;
    for (const [key, delta] of Object.entries(input.aptitudeLevelIncreases)) {
      if (!delta) continue;
      const aptKey = key as AptitudeKey;
      const currentVal = apts[aptKey] ?? 0;
      const rawNext = currentVal + delta;
      if (rawNext > 5) {
        convertedAptitudePoints += rawNext - 5;
        apts[aptKey] = 5;
      } else {
        apts[aptKey] = Math.max(0, rawNext);
      }
    }
  }

  // 9. Aptidões Amaldiçoadas aprendidas (salva sempre a descrição completa)
  if (input.chosenAptitudes && input.chosenAptitudes.length > 0) {
    for (const apt of input.chosenAptitudes) {
      const full = getFullDescriptionByName(apt.name) || apt.description;
      updated.learnedAptitudes!.push({
        name: apt.name,
        category: apt.category,
        description: full,
      });
      updated.features.push(makeFeature(apt.name, full, "apt"));
    }
  }

  // 10. Mestre em 1 Perícia no Nível 10
  if (plan.grantsMasterSkillAt10 && input.masterSkillName) {
    const cur = updated.skills[input.masterSkillName];
    if (cur) {
      cur.trained = true;
      cur.expert = true;
    } else {
      updated.skills[input.masterSkillName] = {
        trained: true,
        expert: true,
        otherBonus: 0,
      };
    }
  }

  // 11. Recalcula Defesa, CD, Ataque da Técnica e Atenção
  updated.defense.dexMod = getModifier(updated.attributes["DEX"] ?? 10);
  updated.defense.total = calcDefense(updated);
  const techAttr = updated.cursedProfile.techniqueAttribute ?? "INT";
  const techAttrVal = updated.attributes[techAttr as AttributeKey] ?? 10;
  updated.cursedProfile.techniqueDC = calcSpellDC(updated.level, techAttrVal, 0);
  updated.cursedProfile.techniqueAttack =
    getModifier(techAttrVal) + Math.floor(updated.level / 2) + getProficiencyBonus(updated.level);
  updated.attention = calcAttention(updated);

  // 12. Registra no histórico de níveis
  const parts: string[] = [
    `Nv ${input.targetLevel} (${input.specialization})`,
    `+${hpGained} PV`,
    `+${peGained} ${plan.isStamina ? "Estamina" : "PE"}`,
  ];
  if (input.chosenClassAbility) parts.push(`Hab: ${input.chosenClassAbility.name}`);
  if (input.chosenTalent) parts.push(`Talento: ${input.chosenTalent.name}`);
  if (input.masterSkillName) parts.push(`Mestre: ${input.masterSkillName}`);
  if (convertedAptitudePoints > 0) {
    parts.push(`${convertedAptitudePoints} pt(s) excedente(s) -> Aptidão gratuita (p. 366)`);
  }
  const summary = parts.join(" • ");

  updated.levelHistory!.push({
    level: input.targetLevel,
    specialization: input.specialization,
    hpGained,
    peGained,
    isMulticlass: plan.isNewMulticlassEntry || undefined,
    summary,
  });

  return { updated, hpGained, peGained, convertedAptitudePoints, summary };
}
