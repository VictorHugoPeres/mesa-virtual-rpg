import { FULL_DESC_LUT } from "./lut";
import { FULL_DESC_CMB } from "./cmb";
import { FULL_DESC_TEC } from "./tec";
import { FULL_DESC_CTL } from "./ctl";
import { FULL_DESC_SUP } from "./sup";
import { FULL_DESC_RES } from "./res";
import { FULL_DESC_TAL } from "./tal";
import { FULL_DESC_APT } from "./apt";
import { CLASS_PROGRESSION_A } from "../classProgressionA";
import { CLASS_PROGRESSION_B } from "../classProgressionB";
import { TALENTS_CATALOG } from "../talentsCatalog";
import { APTITUDES_CATALOG } from "../aptitudesCatalogB";

const ALL_FULL_DESCRIPTIONS: Record<string, string> = {
  ...FULL_DESC_LUT,
  ...FULL_DESC_CMB,
  ...FULL_DESC_TEC,
  ...FULL_DESC_CTL,
  ...FULL_DESC_SUP,
  ...FULL_DESC_RES,
  ...FULL_DESC_TAL,
  ...FULL_DESC_APT,
};

const NAME_TO_FULL_DESC: Record<string, string> = {};
for (const prog of [...CLASS_PROGRESSION_A, ...CLASS_PROGRESSION_B]) {
  for (const ab of prog.selectableAbilities) {
    const desc = ALL_FULL_DESCRIPTIONS[ab.id];
    if (desc) NAME_TO_FULL_DESC[ab.name.trim().toLowerCase()] = desc;
  }
}
for (const tal of TALENTS_CATALOG) {
  const desc = ALL_FULL_DESCRIPTIONS[tal.id];
  if (desc) NAME_TO_FULL_DESC[tal.name.trim().toLowerCase()] = desc;
}
for (const apt of APTITUDES_CATALOG) {
  const desc = ALL_FULL_DESCRIPTIONS[apt.id];
  if (desc) NAME_TO_FULL_DESC[apt.name.trim().toLowerCase()] = desc;
}

export function getFullDescription(id: string): string | undefined {
  return ALL_FULL_DESCRIPTIONS[id];
}

export function getFullDescriptionByName(name: string): string | undefined {
  return NAME_TO_FULL_DESC[(name || "").trim().toLowerCase()];
}
