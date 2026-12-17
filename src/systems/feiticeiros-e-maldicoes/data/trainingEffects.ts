import type { FMCharacterData } from "../schemas";
import { getBaseTrainingId } from "../data/trainingLines";

export type StageKey = "stage1" | "stage2" | "stage3" | "stage4";
export type AptitudeKey = "aura" | "control" | "domain" | "barrier" | "rct" | "special";

function addSkillBonus(sheet: FMCharacterData, skillName: string, delta: number) {
  const cur = sheet.skills[skillName] || { trained: false, expert: false, otherBonus: 0 };
  sheet.skills = {
    ...sheet.skills,
    [skillName]: { ...cur, otherBonus: (cur.otherBonus || 0) + delta },
  };
}

function addAptitude(sheet: FMCharacterData, key: AptitudeKey, delta: number) {
  const cur = sheet.cursedProfile.aptitudes[key] ?? 0;
  sheet.cursedProfile = {
    ...sheet.cursedProfile,
    aptitudes: {
      ...sheet.cursedProfile.aptitudes,
      [key]: Math.max(0, Math.min(5, cur + delta)),
    },
  };
}

function addEnergyMax(sheet: FMCharacterData, delta: number) {
  sheet.energy = {
    ...sheet.energy,
    max: Math.max(0, sheet.energy.max + delta),
    current: Math.max(0, sheet.energy.current + delta),
  };
}

function addHpMax(sheet: FMCharacterData, delta: number) {
  sheet.hp = {
    ...sheet.hp,
    max: Math.max(1, sheet.hp.max + delta),
    current: Math.max(0, sheet.hp.current + delta),
  };
}

/**
 * Aplica ou reverte o efeito mecânico direto de uma etapa de treinamento na ficha.
 * Retorna uma descrição curta do bônus aplicado (ou null se for puramente narrativo/tático).
 */
export function applyTrainingStageEffect(
  sheet: FMCharacterData,
  instanceKey: string,
  stage: 1 | 2 | 3 | 4,
  adding: boolean,
  progress: NonNullable<FMCharacterData["trainings"][string]>
): string | null {
  const baseId = getBaseTrainingId(instanceKey);
  const sign = adding ? 1 : -1;
  const notes: string[] = [];

  if (baseId === "agilidade") {
    if (stage === 1) {
      sheet.movement = Math.max(0, Number((sheet.movement + 1.5 * sign).toFixed(1)));
      notes.push(`${adding ? "+" : "-"}1,5m Deslocamento`);
    } else if (stage === 2) {
      addSkillBonus(sheet, "Acrobacia", 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 Acrobacia`);
    } else if (stage === 3) {
      sheet.initiative += 2 * sign;
      notes.push(`${adding ? "+" : "-"}2 Iniciativa`);
    } else if (stage === 4) {
      addSkillBonus(sheet, "Reflexos", 2 * sign);
      sheet.movement = Math.max(0, Number((sheet.movement + 4.5 * sign).toFixed(1)));
      notes.push(`${adding ? "+" : "-"}2 Reflexos`, `${adding ? "+" : "-"}4,5m Deslocamento`);
    }
  } else if (baseId === "barreiras") {
    if (stage === 2) {
      addAptitude(sheet, "barrier", sign);
      notes.push(`${adding ? "+" : "-"}1 Aptidão Barreiras`);
    }
  } else if (baseId === "compreensao") {
    if (stage === 1) {
      addEnergyMax(sheet, 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 PE Máximo`);
    } else if (stage === 2) {
      addSkillBonus(sheet, "Feitiçaria", sign);
      addSkillBonus(sheet, "Ocultismo", sign);
      notes.push(`${adding ? "+" : "-"}1 Feitiçaria e Ocultismo`);
    } else if (stage === 3) {
      addEnergyMax(sheet, 3 * sign);
      notes.push(`${adding ? "+" : "-"}3 PE Máximo`);
    } else if (stage === 4) {
      addSkillBonus(sheet, "Feitiçaria", 2 * sign);
      addSkillBonus(sheet, "Ocultismo", 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 Feitiçaria e Ocultismo`);
      const apt = (progress.aptitudeChoice || "aura") as AptitudeKey;
      addAptitude(sheet, apt, sign);
      notes.push(`${adding ? "+" : "-"}1 Aptidão (${apt})`);
    }
  } else if (baseId === "controle_energia") {
    if (stage === 1) {
      addEnergyMax(sheet, 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 PE Máximo`);
    } else if (stage === 3) {
      addEnergyMax(sheet, 3 * sign);
      notes.push(`${adding ? "+" : "-"}3 PE Máximo`);
    } else if (stage === 4) {
      addAptitude(sheet, "control", sign);
      notes.push(`${adding ? "+" : "-"}1 Aptidão Controle`);
    }
  } else if (baseId === "energia_reversa") {
    if (stage === 2) {
      addAptitude(sheet, "rct", sign);
      notes.push(`${adding ? "+" : "-"}1 Energia Reversa`);
    }
  } else if (baseId === "luta") {
    if (stage === 2) {
      sheet.defense = {
        ...sheet.defense,
        other: (sheet.defense.other || 0) + 2 * sign,
        total: (sheet.defense.total || 10) + 2 * sign,
      };
      notes.push(`${adding ? "+" : "-"}2 Defesa`);
    }
  } else if (baseId === "pericia" && progress.targetLabel) {
    const skName = progress.targetLabel;
    const cur = sheet.skills[skName] || { trained: false, expert: false, otherBonus: 0 };
    if (stage === 1) {
      if (adding) {
        progress.skillInitialTrained = cur.trained;
        if (!cur.trained) {
          sheet.skills = { ...sheet.skills, [skName]: { ...cur, trained: true } };
          notes.push(`Treinado em ${skName}`);
        } else {
          addSkillBonus(sheet, skName, 1);
          notes.push(`+1 em ${skName}`);
        }
      } else if (progress.skillInitialTrained === false) {
        sheet.skills = { ...sheet.skills, [skName]: { ...cur, trained: false } };
        notes.push(`Removido treino em ${skName}`);
      } else {
        addSkillBonus(sheet, skName, -1);
        notes.push(`-1 em ${skName}`);
      }
    } else if (stage === 3) {
      if (adding) {
        progress.skillInitialExpert = cur.expert;
        if (!cur.expert) {
          sheet.skills = { ...sheet.skills, [skName]: { ...cur, trained: true, expert: true } };
          notes.push(`Mestre em ${skName}`);
        } else {
          addSkillBonus(sheet, skName, 2);
          notes.push(`+2 em ${skName}`);
        }
      } else if (progress.skillInitialExpert === false) {
        sheet.skills = { ...sheet.skills, [skName]: { ...cur, expert: false } };
        notes.push(`Removido Mestre em ${skName}`);
      } else {
        addSkillBonus(sheet, skName, -2);
        notes.push(`-2 em ${skName}`);
      }
    }
  } else if (baseId === "potencial_fisico") {
    if (stage === 1) {
      addEnergyMax(sheet, 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 Estamina Máxima`);
    } else if (stage === 2 && progress.physicalBonus) {
      const nextAttrs = { ...sheet.attributes };
      for (const [k, v] of Object.entries(progress.physicalBonus)) {
        if (v) nextAttrs[k] = Math.max(1, (nextAttrs[k] ?? 10) + v * sign);
      }
      sheet.attributes = nextAttrs;
      notes.push(`${adding ? "Aplicado" : "Revertido"} +2 Atributos Físicos`);
    } else if (stage === 3) {
      addEnergyMax(sheet, 4 * sign);
      notes.push(`${adding ? "+" : "-"}4 Estamina Máxima`);
    }
  } else if (baseId === "resistencia") {
    if (stage === 1) {
      addHpMax(sheet, 4 * sign);
      notes.push(`${adding ? "+" : "-"}4 PV Máximo`);
    } else if (stage === 2) {
      sheet.hitDice = { ...sheet.hitDice, total: Math.max(1, sheet.hitDice.total + 2 * sign) };
      notes.push(`${adding ? "+" : "-"}2 Dados de Vida`);
    } else if (stage === 3) {
      addSkillBonus(sheet, "Fortitude", 2 * sign);
      notes.push(`${adding ? "+" : "-"}2 Fortitude`);
    } else if (stage === 4) {
      addHpMax(sheet, 16 * sign); // +6 da 4ª etapa +10 do Bônus Completo
      notes.push(`${adding ? "+" : "-"}16 PV Máximo (6 + 10 completo)`);
    }
  }

  return notes.length > 0 ? notes.join(" • ") : null;
}
