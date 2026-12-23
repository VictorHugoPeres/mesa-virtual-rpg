import {
  AttributeKey,
  ATTRIBUTE_KEYS,
  createDefaultCharacter,
  FMCharacterData,
  getModifier,
  calcDefense,
  calcAttention,
  calcInitiative,
  calcSpellDC,
  calcSuggestedHP,
  calcSuggestedPE,
} from "@/systems/feiticeiros-e-maldicoes";
import { WizardState } from "./wizardTypes";
import { UNIFORMS_CATALOG, SHIELDS_CATALOG } from "../../data/equipment";
import {
  applyLevel1Features,
  applyLevel1FeatBonuses,
  buildStartingWeapons,
  buildStartingInventory,
} from "./wizardPayloadHelpers";

export function calculateFinalAttributes(state: WizardState): Record<AttributeKey, number> {
  const res: Record<AttributeKey, number> = { ...state.baseAttributes };

  if (state.attributeBonuses && Object.keys(state.attributeBonuses).length > 0) {
    (ATTRIBUTE_KEYS as readonly AttributeKey[]).forEach((key) => {
      res[key] = (res[key] || 0) + (state.attributeBonuses?.[key] || 0);
    });
  } else {
    const isRestringido = state.origin === "Restringido";
    if (isRestringido) {
      res.FOR = (res.FOR || 10) + 1;
      res.DEX = (res.DEX || 10) + 1;
      res.CON = (res.CON || 10) + 1;
      res[state.bonusPlus2] = (res[state.bonusPlus2] || 10) + 2;
    } else {
      res[state.bonusPlus2] = (res[state.bonusPlus2] || 10) + 2;
      res[state.bonusPlus1] = (res[state.bonusPlus1] || 10) + 1;
    }
  }

  // Aplica bônus do Talento "Incremento de Atributo" (1º Nível)
  if (state.level1FeatId === "incremento_atributo" && state.level1FeatChoice?.attrs?.length) {
    const mode = state.level1FeatChoice.mode === "plus1" ? "plus1" : "plus2";
    const attrs = state.level1FeatChoice.attrs;
    if (mode === "plus1") {
      Array.from(new Set(attrs)).slice(0, 2).forEach((k) => {
        res[k] = (res[k] || 10) + 1;
      });
    } else if (attrs[0]) {
      res[attrs[0]] = (res[attrs[0]] || 10) + 2;
    }
  }

  return res;
}

export function buildCharacterSheet(state: WizardState): FMCharacterData {
  const finalAttrs = calculateFinalAttributes(state);
  const forMod = getModifier(finalAttrs.FOR);
  const dexMod = getModifier(finalAttrs.DEX);
  const conMod = getModifier(finalAttrs.CON);
  const chosenKeyAttr = state.keyAttribute || state.techniqueAttribute || "FOR";
  const keyAttrMod = getModifier(finalAttrs[chosenKeyAttr] || 10);
  const isRestringido = state.origin === "Restringido" || state.specialization === "Restringido";

  const hpMax = calcSuggestedHP(state.specialization, 1, conMod, state.clan);
  const peMax = isRestringido
    ? 4 // Estamina do Restringido no nível 1 (4 pontos)
    : calcSuggestedPE(state.specialization, 1, keyAttrMod, { origin: state.origin, clan: state.clan });

  const sheet = createDefaultCharacter(state.name.trim(), state.type, state.specialization, state.origin);
  sheet.attributes = finalAttrs;
  sheet.clan = state.clan || "";
  sheet.keyAttribute = chosenKeyAttr;
  sheet.hp = { current: hpMax, max: hpMax, temp: 0 };
  sheet.energy = { current: peMax, max: peMax, temp: 0 };
  sheet.integrity = { current: hpMax, max: hpMax, temp: 0 };
  sheet.movement = isRestringido ? 12 : 9;

  applyLevel1Features(sheet, state);

  // Testes de Resistência
  if (state.chosenSavingThrow && sheet.skills[state.chosenSavingThrow]) {
    sheet.skills[state.chosenSavingThrow].trained = true;
  }
  if (isRestringido) {
    if (sheet.skills["Fortitude"]) sheet.skills["Fortitude"].trained = true;
    if (sheet.skills["Reflexos"]) sheet.skills["Reflexos"].trained = true;
  }

  // Perícias Treinadas
  for (const skillName of state.trainedSkills) {
    if (!sheet.skills[skillName]) {
      sheet.skills[skillName] = { trained: true, expert: false, otherBonus: 0 };
    } else {
      sheet.skills[skillName].trained = true;
    }
  }

  // Perícias Mestre
  for (const skillName of state.expertSkills || []) {
    if (!sheet.skills[skillName]) {
      sheet.skills[skillName] = { trained: true, expert: true, otherBonus: 0 };
    } else {
      sheet.skills[skillName].trained = true;
      sheet.skills[skillName].expert = true;
    }
  }

  // Ofícios
  for (const craftName of state.craftSkills || []) {
    if (!sheet.skills[craftName]) {
      sheet.skills[craftName] = { trained: true, expert: false, otherBonus: 0 };
    }
  }

  // Uniforme e Escudo na Defesa
  const uniformItem = UNIFORMS_CATALOG.find((u) => u.id === (state.selectedUniform || "uniforme-comum"));
  const shieldItem = SHIELDS_CATALOG.find((s) => s.id === state.selectedShield);

  sheet.defense.dexMod = dexMod;
  sheet.defense.uniform = uniformItem ? uniformItem.caBonus : 0;
  sheet.defense.shield = shieldItem ? shieldItem.caBonus : 0;
  sheet.defense.total = calcDefense(sheet);
  sheet.attention = calcAttention(sheet);
  sheet.initiative = calcInitiative(sheet);

  applyLevel1FeatBonuses(sheet, state);

  sheet.cursedProfile = {
    techniqueName: state.techniqueName,
    techniqueDesc: state.techniqueDesc,
    techniqueAttribute: state.techniqueAttribute,
    techniqueDC: calcSpellDC(1, finalAttrs[state.techniqueAttribute] || 10),
    techniqueAttack: 2 + getModifier(finalAttrs[state.techniqueAttribute] || 10),
    techniqueSkill: "Feitiçaria",
    aptitudes: { aura: 0, control: 0, domain: 0, barrier: 0, rct: 0, special: 0 },
    spells: state.spells.map((s, idx) => ({
      id: `spell-${idx + 1}`,
      name: s.name,
      level: s.level,
      peCost: s.cost,
      action: s.action,
      range: s.range,
      duration: "Instantânea",
      effect: s.description,
    })),
    domainExpansion: state.domainExpansion
      ? {
          name: state.domainExpansion.name,
          type: state.domainExpansion.type,
          description: state.domainExpansion.description,
          cost: state.domainExpansion.cost,
        }
      : { name: "", type: "Letal", description: "", cost: 10 },
  };

  sheet.weapons = buildStartingWeapons(state, forMod, dexMod);
  sheet.inventory = buildStartingInventory(state, uniformItem, shieldItem);

  if (state.concept) {
    sheet.personal.ideals = state.concept;
  }

  return sheet;
}
