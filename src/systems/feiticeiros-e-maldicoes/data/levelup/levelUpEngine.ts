import type { AttributeKey, Specialization } from "../../constants";
import { SPEC_TABLE } from "../../constants";
import { getModifier, getProficiencyBonus } from "../../formulas";
import type { FMCharacterData } from "../../schemas";
import { CLASS_PROGRESSION_A } from "./classProgressionA";
import { CLASS_PROGRESSION_B } from "./classProgressionB";
import type {
  ClassProgressionData,
  LevelUpPlan,
  OriginLevelGain,
  RequirementCheck,
  RequirementResult,
} from "./types";

export const ALL_CLASS_PROGRESSIONS: ClassProgressionData[] = [
  ...CLASS_PROGRESSION_A,
  ...CLASS_PROGRESSION_B,
];

export function getClassProgression(specialization: Specialization): ClassProgressionData {
  return (
    ALL_CLASS_PROGRESSIONS.find((c) => c.specialization === specialization) ??
    ALL_CLASS_PROGRESSIONS[0]
  );
}

export function getEffectiveClassLevels(data: FMCharacterData): Record<string, number> {
  if (data.classLevels && Object.keys(data.classLevels).length > 0) {
    return { ...data.classLevels };
  }
  return { [data.specialization]: Math.max(1, data.level || 1) };
}

/**
 * Valida se o personagem pode pegar um nível em targetSpec (Multiclasse p. 47).
 */
export function validateMulticlass(
  data: FMCharacterData,
  targetSpec: Specialization
): { allowed: boolean; reason?: string } {
  const classLevels = getEffectiveClassLevels(data);
  if (classLevels[targetSpec]) {
    return { allowed: true };
  }

  // Bloqueios de Origem/Especialização
  if (data.origin === "Restringido" || data.specialization === "Restringido" || targetSpec === "Restringido") {
    return { allowed: false, reason: "Restringidos não podem realizar multiclasse (p. 47)." };
  }
  if (data.origin === "Corpo Amaldiçoado Mutante") {
    return { allowed: false, reason: "Corpo Amaldiçoado Mutante não pode realizar multiclasse." };
  }
  if (data.origin === "Sem Técnica" && targetSpec === "Especialista em Técnica") {
    return { allowed: false, reason: "Origem Sem Técnica não pode fazer multiclasse em Especialista em Técnica (p. 37)." };
  }

  const prog = getClassProgression(targetSpec);
  const meetsAttr = prog.multiclassKeyAttrs.some(
    (attr) => (data.attributes[attr] ?? 10) >= prog.multiclassMinScore
  );
  if (!meetsAttr) {
    const attrsText = prog.multiclassKeyAttrs.join(" ou ");
    return {
      allowed: false,
      reason: `Multiclasse em ${targetSpec} exige ${attrsText} ${prog.multiclassMinScore}+ (p. 47).`,
    };
  }

  return { allowed: true };
}

/**
 * Verifica se um personagem atende aos pré-requisitos estruturados de
 * Habilidade de Especialização, Talento ou Aptidão Amaldiçoada.
 */
export function checkRequirements(
  data: FMCharacterData,
  req?: RequirementCheck,
  targetLevel?: number,
  targetClassLevel?: number
): RequirementResult {
  if (!req) return { met: true, reasons: [] };
  const reasons: string[] = [];
  const level = targetLevel ?? data.level ?? 1;

  if (req.minLevel && level < req.minLevel) {
    reasons.push(`Exige Nível ${req.minLevel}+`);
  }
  if (req.minClassLevel && (targetClassLevel ?? level) < req.minClassLevel) {
    reasons.push(`Exige Nível de Especialização ${req.minClassLevel}+`);
  }
  if (req.minAttributes) {
    for (const [attr, min] of Object.entries(req.minAttributes)) {
      const val = data.attributes[attr as AttributeKey] ?? 10;
      if (min && val < min) reasons.push(`Exige ${attr} ${min}+ (atual ${val})`);
    }
  }
  if (req.anyOfAttributes && req.anyOfAttributes.length > 0) {
    const ok = req.anyOfAttributes.some((item) => (data.attributes[item.attr] ?? 10) >= item.min);
    if (!ok) {
      reasons.push(`Exige ${req.anyOfAttributes.map((i) => `${i.attr} ${i.min}+`).join(" ou ")}`);
    }
  }
  if (req.trainedSkills) {
    for (const skill of req.trainedSkills) {
      const entry = data.skills[skill];
      if (!entry?.trained && !entry?.expert) reasons.push(`Exige Treino em ${skill}`);
    }
  }
  if (req.masterSkills) {
    for (const skill of req.masterSkills) {
      if (!data.skills[skill]?.expert) reasons.push(`Exige Mestre em ${skill}`);
    }
  }
  if (req.anyTrainedSkillOf && req.anyTrainedSkillOf.length > 0) {
    const ok = req.anyTrainedSkillOf.some((s) => data.skills[s]?.trained || data.skills[s]?.expert);
    if (!ok) reasons.push(`Exige Treino em ${req.anyTrainedSkillOf.join(" ou ")}`);
  }
  if (req.minTrainedCrafts) {
    const count = Object.entries(data.skills).filter(
      ([name, s]) => name.startsWith("Ofício") && (s.trained || s.expert)
    ).length;
    if (count < req.minTrainedCrafts) reasons.push(`Exige ${req.minTrainedCrafts} Ofícios treinados`);
  }
  if (req.minAptitudes) {
    const apts = data.cursedProfile?.aptitudes;
    for (const [key, min] of Object.entries(req.minAptitudes)) {
      const cur = apts?.[key as keyof typeof apts] ?? 0;
      if (min && cur < min) reasons.push(`Exige nível ${min}+ em ${key}`);
    }
  }
  if (req.requiredOrigins && !req.requiredOrigins.includes(data.origin)) {
    reasons.push(`Exige Origem: ${req.requiredOrigins.join(" ou ")}`);
  }
  if (req.forbiddenOrigins && req.forbiddenOrigins.includes(data.origin)) {
    reasons.push(`Indisponível para Origem ${data.origin}`);
  }
  const ownedNames = new Set<string>([
    ...(data.features ?? []).map((f) => f.name.toLowerCase()),
    ...(data.talents ?? []).map((t) => t.name.toLowerCase()),
    ...(data.learnedAptitudes ?? []).map((a) => a.name.toLowerCase()),
  ]);
  for (const list of [req.requiredFeatures, req.requiredTalents, req.requiredAptitudes]) {
    if (!list) continue;
    for (const needed of list) {
      if (!ownedNames.has(needed.toLowerCase())) reasons.push(`Exige ${needed}`);
    }
  }
  if (req.requiresSpells && (data.cursedProfile?.spells?.length ?? 0) === 0) {
    reasons.push("Exige possuir Feitiços");
  }

  return { met: reasons.length === 0, reasons };
}

function getOriginLevelGains(origin: string, targetLevel: number): OriginLevelGain[] {
  const gains: OriginLevelGain[] = [];
  if (origin === "Inato" && [4, 8, 12, 16, 20].includes(targetLevel)) {
    gains.push({ label: "Inato", description: "Refina a afinidade natural com sua Técnica Inata." });
  }
  if (origin === "Derivado" && [5, 10, 15, 20].includes(targetLevel)) {
    gains.push({ label: "Derivado", description: "Evolução adicional na reserva/controle de energia derivada." });
  }
  if (origin === "Restringido" && [4, 8, 12, 16, 20].includes(targetLevel)) {
    gains.push({ label: "Restringido", description: "Dádiva do Céu: +2 pontos adicionais entre FOR/DES/CON." });
  }
  if (origin === "Feto Amaldiçoado Híbrido" && [6, 12, 18].includes(targetLevel)) {
    gains.push({ label: "Feto Híbrido", description: "Evolução das características da Anatomia Híbrida." });
  }
  if (origin === "Sem Técnica" && [4, 8, 12, 16, 20].includes(targetLevel)) {
    gains.push({ label: "Sem Técnica", description: "Evolução de preparo tático / acesso a estilos anti-jujutsu." });
  }
  if (origin === "Feiticeiro Reencarnado" && targetLevel % 5 === 0) {
    gains.push({ label: "Reencarnado", description: "Resgate adicional de memórias/aptidões da era passada." });
  }
  if (origin === "Maldição") {
    gains.push({ label: "Maldição", description: "+1 PE adicional automático por nível." });
  }
  return gains;
}

/**
 * Gera o plano completo de tudo que o personagem ganha ao subir de currentLevel → targetLevel
 * escolhendo a especialização informada.
 */
export function getLevelUpPlan(
  data: FMCharacterData,
  specialization: Specialization,
  targetLevel: number = Math.min(20, (data.level || 1) + 1)
): LevelUpPlan {
  const currentLevel = data.level || 1;
  const classLevels = getEffectiveClassLevels(data);
  const currentClassLevel = classLevels[specialization] ?? 0;
  const targetClassLevel = currentClassLevel + 1;
  const isMulticlass = Object.keys(classLevels).length > 1 || !classLevels[specialization];
  const isNewMulticlassEntry = isMulticlass && currentClassLevel === 0;

  const spec = SPEC_TABLE[specialization] || SPEC_TABLE["Lutador"];
  const prog = getClassProgression(specialization);
  const conMod = getModifier(data.attributes["CON"] ?? 10);
  const isRestricted = data.origin === "Restringido" || specialization === "Restringido";

  let peGain = isRestricted ? 4 : spec.pePerLevel;
  if (!isRestricted && data.origin === "Maldição") peGain += 1;
  if (!isRestricted && data.clan === "Gojo" && targetLevel % 2 === 0) peGain += 1;

  const aptitudeLevelPoints =
    isRestricted || targetLevel % 2 !== 0 ? 0 : targetLevel === 10 || targetLevel === 20 ? 2 : 1;

  const autoAbilitiesUnlocked = prog.autoAbilities.filter((a) => a.level === targetClassLevel);

  const spellHint = isRestricted
    ? targetLevel % 2 === 0
      ? "Pode aprender nova Técnica Marcial ao subir de nível."
      : undefined
    : data.origin === "Sem Técnica"
    ? targetLevel >= 4
      ? "Pode consultar/adquirir técnicas do Novo Estilo da Sombra."
      : undefined
    : "Verifique novos slots de Feitiço disponíveis para o seu nível.";

  return {
    currentLevel,
    targetLevel,
    specialization,
    currentClassLevel,
    targetClassLevel,
    isMulticlass,
    isNewMulticlassEntry,
    hpFixedGain: spec.hpPerLevel,
    hpDie: spec.hitDie,
    hpConBonusPerLevel: conMod,
    hpKamoBonus: data.clan === "Kamo",
    hpLevel10ConBonus: targetLevel === 10,
    peGain,
    isStamina: isRestricted,
    peKeyAttrHint:
      isNewMulticlassEntry && spec.addsAttributeToPE
        ? "Na multiclasse (p. 47), não se soma o modificador de atributo no PE inicial da 2ª classe."
        : undefined,
    grantsAttributeIncrease: [4, 8, 12, 16, 20].includes(targetLevel),
    attributePointsToSpend: [4, 8, 12, 16, 20].includes(targetLevel) ? 2 : 0,
    grantsClassAbilityOrTalent: !isNewMulticlassEntry,
    grantsAptitudeLevelUp: aptitudeLevelPoints > 0,
    aptitudeLevelPoints,
    grantsCursedAptitude: !isRestricted,
    grantsMasterSkillAt10: targetLevel === 10,
    newSpellSlotsHint: spellHint,
    autoAbilitiesUnlocked,
    originGains: getOriginLevelGains(data.origin, targetLevel),
    btBefore: getProficiencyBonus(currentLevel),
    btAfter: getProficiencyBonus(targetLevel),
    halfLevelBefore: Math.floor(currentLevel / 2),
    halfLevelAfter: Math.floor(targetLevel / 2),
  };
}
