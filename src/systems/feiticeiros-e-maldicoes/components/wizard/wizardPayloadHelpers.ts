import { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { WizardState } from "./wizardTypes";
import { WIZARD_WEAPONS } from "./wizardPresets";
import { SPECIALIZATIONS_DATA } from "../../data/specializations";
import { SPEC_LEVEL1_OPTIONS } from "./SpecChoicesSection";
import {
  WEAPONS_CATALOG,
  TOOL_KITS_CATALOG,
  GENERAL_GEAR_CATALOG,
  SPECIALIZATION_PROFICIENCIES,
} from "../../data/equipment";

export function applyLevel1Features(sheet: FMCharacterData, state: WizardState): void {
  if (state.anatomyTrait) {
    sheet.features.push({
      id: "feat-anatomy",
      name: `Anatomia: ${state.anatomyTrait}`,
      current: 1,
      max: 1,
      cost: "-",
      description: "Característica de Anatomia (1º Nível) de Feto Amaldiçoado Híbrido.",
    });
  }

  // Escolha específica de 1º Nível da Especialização
  const specChoices = SPEC_LEVEL1_OPTIONS[state.specialization]?.options || [];
  if (state.level1Choice) {
    const chosenOpt = specChoices.find((o) => o.name === state.level1Choice);
    sheet.features.push({
      id: "feat-level1-spec",
      name: state.level1Choice,
      current: 1,
      max: 1,
      cost: chosenOpt?.cost || "-",
      description: chosenOpt?.desc || `Escolha de 1º Nível da Especialização ${state.specialization}.`,
    });
  }

  // Habilidades base de 1º Nível da Especialização
  const specDetails = SPECIALIZATIONS_DATA.find((s) => s.name === state.specialization);
  if (specDetails) {
    for (const feat of specDetails.level1Features) {
      const alreadyAdded = sheet.features.some(
        (f) => f.name.toLowerCase() === feat.name.toLowerCase()
      );
      if (!alreadyAdded) {
        const peMatch = feat.description.match(/(\d+)\s*PE/i);
        sheet.features.push({
          id: `feat-spec-${feat.name.toLowerCase().replace(/\s+/g, "-")}`,
          name: feat.name,
          current: 1,
          max: 1,
          cost: peMatch ? `${peMatch[1]} PE` : "-",
          description: feat.description,
        });
      }
    }
  }

  if (state.level1FeatName) {
    let choiceSuffix = "";
    if (state.level1FeatId === "incremento_atributo" && state.level1FeatChoice?.attrs?.length) {
      choiceSuffix =
        state.level1FeatChoice.mode === "plus1"
          ? ` (+1 ${state.level1FeatChoice.attrs.slice(0, 2).join(", +1 ")})`
          : ` (+2 ${state.level1FeatChoice.attrs[0]})`;
    } else if (state.level1FeatId === "especialista_pericia" && state.level1FeatChoice?.skills?.length) {
      choiceSuffix =
        state.level1FeatChoice.mode === "expert"
          ? ` (Mestre: ${state.level1FeatChoice.skills[0]})`
          : ` (Treinadas: ${state.level1FeatChoice.skills.slice(0, 2).join(", ")})`;
    }
    sheet.features.push({
      id: `feat-level1-${state.level1FeatId || "origem"}`,
      name: `${state.level1FeatType === "aptidao" ? "Aptidão: " : "Talento: "}${state.level1FeatName}${choiceSuffix}`,
      current: 1,
      max: 1,
      cost: "-",
      description: state.level1FeatDesc || "Concedido no 1º Nível pela Origem.",
    });
  }
}

export function applyLevel1FeatBonuses(sheet: FMCharacterData, state: WizardState): void {
  if (state.level1FeatId === "atleta_nato") {
    sheet.movement += 3;
  } else if (state.level1FeatId === "mente_focada") {
    if (sheet.skills["Astúcia"]) sheet.skills["Astúcia"].otherBonus += 2;
    if (sheet.skills["Vontade"]) sheet.skills["Vontade"].otherBonus += 2;
  } else if (state.level1FeatId === "reflexos_rapidos") {
    sheet.initiative += 3;
  } else if (state.level1FeatId === "tolerancia_dor") {
    sheet.hp.max += 5;
    sheet.hp.current += 5;
  } else if (state.level1FeatId === "olhos_atentos") {
    sheet.attention += 5;
  } else if (state.level1FeatId === "presenca_imponente") {
    if (sheet.skills["Intimidação"]) sheet.skills["Intimidação"].otherBonus += 2;
    if (sheet.skills["Persuasão"]) sheet.skills["Persuasão"].otherBonus += 2;
  } else if (state.level1FeatId === "especialista_pericia" && state.level1FeatChoice?.skills?.length) {
    if (state.level1FeatChoice.mode === "expert") {
      const sk = state.level1FeatChoice.skills[0];
      sheet.skills[sk] = { ...(sheet.skills[sk] || { otherBonus: 0 }), trained: true, expert: true };
    } else {
      state.level1FeatChoice.skills.slice(0, 2).forEach((sk) => {
        sheet.skills[sk] = { ...(sheet.skills[sk] || { expert: false, otherBonus: 0 }), trained: true };
      });
    }
  }
}

export function buildStartingWeapons(
  state: WizardState,
  forMod: number,
  dexMod: number
): FMCharacterData["weapons"] {
  const specProf = SPECIALIZATION_PROFICIENCIES[state.specialization] || SPECIALIZATION_PROFICIENCIES["Lutador"];
  return state.selectedWeapons.map((wId) => {
    const item = WEAPONS_CATALOG.find((w) => w.id === wId) || WIZARD_WEAPONS.find((w) => w.id === wId);
    if (!item) {
      return {
        name: wId,
        attackBonus: 2 + dexMod,
        damage: "1d6",
        critical: "20 / x2",
        damageType: "Impacto",
        range: "Corpo a corpo",
      };
    }

    const isCatalog = "category" in item && "properties" in item && Array.isArray(item.properties);
    const category = isCatalog ? (item as any).category : (item as any).type;
    const properties: string[] = isCatalog ? (item as any).properties : [];
    const hasProf = specProf.weapons.includes(category);
    const isAgile = properties.includes("Ágil");
    const isRanged = category === "Distância" || category === "Fogo" || category === "Arremesso";

    const statMod = isRanged ? dexMod : isAgile ? Math.max(forMod, dexMod) : forMod;
    const attackBonus = (hasProf ? 2 : 0) + statMod;
    const dmgBonusStr = statMod > 0 ? `+${statMod}` : statMod < 0 ? `${statMod}` : "";
    const baseDamage = (item as any).damage;

    return {
      name: item.name,
      attackBonus,
      damage: `${baseDamage}${dmgBonusStr}`,
      critical: isCatalog ? (item as any).critical : "20 / x2",
      damageType: isCatalog ? (item as any).damageType : (item as any).type,
      range: isCatalog ? (item as any).range : (item as any).properties?.includes("Distância") ? "18m" : "Corpo a corpo",
    };
  });
}

export function buildStartingInventory(
  state: WizardState,
  uniformItem?: { id: string; name: string; slots: number; cost: number; description: string },
  shieldItem?: { id: string; name: string; slots: number; cost: number; description: string; rdBonus: number }
): FMCharacterData["inventory"] {
  const inventoryItems: FMCharacterData["inventory"] = [];

  if (uniformItem) {
    inventoryItems.push({
      id: uniformItem.id,
      name: uniformItem.name,
      quantity: 1,
      slots: uniformItem.slots,
      cost: `${uniformItem.cost} pt`,
      description: uniformItem.description,
    });
  }

  if (shieldItem) {
    inventoryItems.push({
      id: shieldItem.id,
      name: shieldItem.name,
      quantity: 1,
      slots: shieldItem.slots,
      cost: `${shieldItem.cost} pt`,
      description: `${shieldItem.description} (RD ${shieldItem.rdBonus})`,
    });
  }

  for (const wId of state.selectedWeapons) {
    const item = WEAPONS_CATALOG.find((w) => w.id === wId);
    if (item) {
      inventoryItems.push({
        id: item.id,
        name: item.name,
        quantity: 1,
        slots: item.slots,
        cost: `${item.cost} pt`,
        description: `${item.description} [${item.properties.join(", ")}]`,
      });
    }
  }

  const kit = TOOL_KITS_CATALOG.find((k) => k.id === state.selectedToolKit);
  if (kit) {
    inventoryItems.push({
      id: kit.id,
      name: kit.name,
      quantity: 1,
      slots: kit.slots,
      cost: "0 pt (Incluso)",
      description: kit.description,
    });
  }

  for (const gId of state.selectedGear || []) {
    const gear = GENERAL_GEAR_CATALOG.find((g) => g.id === gId);
    if (gear) {
      inventoryItems.push({
        id: gear.id,
        name: gear.name,
        quantity: 1,
        slots: gear.slots,
        cost: `${gear.cost} pt`,
        description: `${gear.description} (${gear.utility})`,
      });
    }
  }

  return inventoryItems;
}
