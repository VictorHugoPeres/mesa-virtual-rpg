/**
 * Pré-processamento retroativo para fichas salvas em versões anteriores:
 * - Converte CAR -> PRE em atributos, keyAttribute, techniqueAttribute e invocações.
 * - Descarta graciosamente antigas perícias Luta e Pontaria.
 */
export function migrateLegacyCharacterData(val: unknown): unknown {
  if (!val || typeof val !== "object") return val;
  const obj = { ...(val as Record<string, unknown>) };

  // 1. Converte CAR -> PRE nos atributos
  if (obj.attributes && typeof obj.attributes === "object") {
    const attrs = { ...(obj.attributes as Record<string, unknown>) };
    if ("CAR" in attrs && !("PRE" in attrs)) {
      attrs.PRE = attrs.CAR;
    }
    delete attrs.CAR;
    obj.attributes = attrs;
  }

  if (obj.keyAttribute === "CAR") {
    obj.keyAttribute = "PRE";
  }

  if (obj.cursedProfile && typeof obj.cursedProfile === "object") {
    const cp = { ...(obj.cursedProfile as Record<string, unknown>) };
    if (cp.techniqueAttribute === "CAR") {
      cp.techniqueAttribute = "PRE";
    }
    obj.cursedProfile = cp;
  }

  // 2. Descarta graciosamente antigas perícias Luta e Pontaria
  if (obj.skills && typeof obj.skills === "object") {
    const skills = { ...(obj.skills as Record<string, unknown>) };
    delete skills["Luta"];
    delete skills["Pontaria"];
    obj.skills = skills;
  }

  // 3. Converte CAR -> PRE nas invocações
  if (Array.isArray(obj.invocations)) {
    obj.invocations = obj.invocations.map((inv) => {
      if (!inv || typeof inv !== "object") return inv;
      const invObj = { ...(inv as Record<string, unknown>) };
      if (invObj.attributes && typeof invObj.attributes === "object") {
        const attrs = { ...(invObj.attributes as Record<string, unknown>) };
        if ("CAR" in attrs && !("PRE" in attrs)) {
          attrs.PRE = attrs.CAR;
        }
        delete attrs.CAR;
        invObj.attributes = attrs;
      }
      return invObj;
    });
  }

  return obj;
}
