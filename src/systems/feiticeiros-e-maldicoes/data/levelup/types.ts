import type { AttributeKey, Specialization } from "../../constants";

export type AptitudeArea =
  | "Aura"
  | "Controle e Leitura"
  | "Barreira"
  | "Domínio"
  | "Energia Reversa"
  | "Especiais";

export type AptitudeKey = "aura" | "control" | "barrier" | "domain" | "rct" | "special";

export interface RequirementCheck {
  minLevel?: number;
  minClassLevel?: number;
  minAttributes?: Partial<Record<AttributeKey, number>>;
  anyOfAttributes?: Array<{ attr: AttributeKey; min: number }>;
  trainedSkills?: string[];
  masterSkills?: string[];
  anyTrainedSkillOf?: string[];
  minTrainedCrafts?: number;
  minAptitudes?: Partial<Record<AptitudeKey, number>>;
  requiredOrigins?: string[];
  forbiddenOrigins?: string[];
  requiredFeatures?: string[];
  requiredAptitudes?: string[];
  requiredTalents?: string[];
  requiresSpells?: boolean;
  label?: string;
}

export interface AutoClassAbility {
  level: number;
  name: string;
  type: "passiva" | "acao" | "reacao";
  description: string;
}

export interface SelectableClassAbility {
  id: string;
  name: string;
  minLevel: 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16;
  page: number;
  summary: string;
  fullDescription?: string;
  prerequisites?: string;
  requirements?: RequirementCheck;
}

export interface ClassProgressionData {
  specialization: Specialization;
  hpBase: number;
  hpPerLevel: number;
  hitDie: string;
  pePerLevel: number;
  addsKeyAttrToPE: boolean;
  multiclassKeyAttrs: AttributeKey[];
  multiclassMinScore: number;
  canMulticlass: boolean;
  autoAbilities: AutoClassAbility[];
  selectableAbilities: SelectableClassAbility[];
}

export interface TalentCatalogEntry {
  id: string;
  name: string;
  category: "Geral" | "Origem";
  page: number;
  description: string;
  fullDescription?: string;
  prerequisites?: string;
  requirements?: RequirementCheck;
  originTag?: string;
}

export interface AptitudeCatalogEntry {
  id: string;
  name: string;
  category: AptitudeArea;
  aptitudeKey: AptitudeKey;
  page: number;
  description: string;
  fullDescription?: string;
  prerequisites?: string;
  requirements?: RequirementCheck;
}

export interface OriginLevelGain {
  label: string;
  description: string;
}

export interface LevelUpPlan {
  currentLevel: number;
  targetLevel: number;
  specialization: Specialization;
  currentClassLevel: number;
  targetClassLevel: number;
  isMulticlass: boolean;
  isNewMulticlassEntry: boolean;
  hpFixedGain: number;
  hpDie: string;
  hpConBonusPerLevel: number;
  hpKamoBonus: boolean;
  hpLevel10ConBonus: boolean;
  peGain: number;
  isStamina: boolean;
  peKeyAttrHint?: string;
  grantsAttributeIncrease: boolean;
  attributePointsToSpend: number;
  grantsClassAbilityOrTalent: boolean;
  grantsAptitudeLevelUp: boolean;
  aptitudeLevelPoints: number;
  grantsCursedAptitude: boolean;
  grantsMasterSkillAt10: boolean;
  newSpellSlotsHint?: string;
  autoAbilitiesUnlocked: AutoClassAbility[];
  originGains: OriginLevelGain[];
  btBefore: number;
  btAfter: number;
  halfLevelBefore: number;
  halfLevelAfter: number;
  aptitudeOverflowWarning?: string;
}

export interface LevelUpChoiceInput {
  targetLevel: number;
  specialization: Specialization;
  hpMode: "fixed" | "rolled";
  rolledHpValue?: number;
  attributeIncreases?: Partial<Record<AttributeKey, number>>;
  chosenClassAbility?: { name: string; description: string };
  chosenTalent?: { name: string; description: string };
  aptitudeLevelIncreases?: Partial<Record<AptitudeKey, number>>;
  chosenAptitudes?: Array<{ name: string; category: AptitudeArea; description: string }>;
  masterSkillName?: string;
  keyAttributeForPE?: AttributeKey;
  extraNotes?: string;
}

export interface RequirementResult {
  met: boolean;
  reasons: string[];
}
