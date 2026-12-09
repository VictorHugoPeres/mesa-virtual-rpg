import { SpecialItemDef, SPECIAL_ITEMS_LOW, COOK_MEALS, ConsumableEffect } from "./specialItems";

export const SPECIAL_ITEMS_HIGH: SpecialItemDef[] = [
  // CUSTO 3
  { id: "aneis_conhecimento", name: "Anéis do Conhecimento", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Sabedoria (SAB) em +2 (até máximo 30)." },
  { id: "antidoto_superior", name: "Antídoto Superior", category: "Fármaco", cost: 3, slots: 0.5, action: "Ação Bônus", description: "Cura Envenenado e venenos até custo 3 (CD 35) ou 2° Grau." },
  { id: "bracelete_forca", name: "Bracelete da Força", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Força (FOR) em +2 (até máximo 30)." },
  { id: "chaveiro_absorsor", name: "Chaveiro Absorsor", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Recupera 2 PE ao eliminar inimigo com energia amaldiçoada." },
  { id: "cinturao_inabalavel", name: "Cinturão do Inabalável", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Constituição (CON) em +2 (até máximo 30)." },
  { id: "dominio_simples_contido", name: "Domínio Simples Contido", category: "Talismã", cost: 3, slots: 0.5, action: "Ação Comum", description: "Ergue um Domínio Simples sem custo de PE por até 2 rodadas (protege apenas o portador)." },
  { id: "faixas_celeres", name: "Faixas Céleres", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Destreza (DEX) em +2 (até máximo 30)." },
  { id: "mistura_profana", name: "Mistura Profana", category: "Mistura", cost: 3, slots: 0.5, action: "Ação Comum", description: "Reduz o custo de todas as habilidades em 1 PE durante 1 cena (gera 1 nível de Exaustão após)." },
  { id: "mix_energetico_grande", name: "Mix Energético Grande", category: "Fármaco", cost: 3, slots: 0.5, action: "Ação Bônus", description: "Recupera 10 pontos de Estamina.", consumableEffect: { resource: "stamina", amount: 10 } },
  { id: "ombreiras_vigor_sup", name: "Ombreiras do Vigor Superior", category: "Acessório", cost: 3, slots: 1, action: "Passivo", description: "Aumenta seus Pontos de Vida Máximos em +20 enquanto equipado." },
  { id: "ornamento_fascinante", name: "Ornamento Fascinante", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Presença (PRE) em +2 (até máximo 30)." },
  { id: "pingente_intelecto", name: "Pingente do Intelecto", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Aumenta Inteligência (INT) em +2 (até máximo 30)." },
  { id: "pulseira_primacial", name: "Pulseira Primacial", category: "Acessório", cost: 3, slots: 0.5, action: "Passivo", description: "Torna você Mestre em 1 perícia já treinada à sua escolha." },
  { id: "remedio_complexo", name: "Remédio Complexo", category: "Fármaco", cost: 3, slots: 0.5, action: "Ação Comum", description: "Permite gastar até 12 Dados de Vida imediatamente para se curar." },
  { id: "terco_perolas", name: "Terço de Pérolas Carregadas", category: "Espiritual", cost: 3, slots: 0.5, action: "Ação Bônus", description: "Consome o terço para recuperar 10 Pontos de Energia Amaldiçoada (PE).", consumableEffect: { resource: "pe", amount: 10 } },
  { id: "veneno_maldito", name: "Veneno Maldito (CD 35)", category: "Mistura", cost: 3, slots: 0.5, action: "Ação Bônus", description: "Contato (Fortitude CD 35): alvo fica Exposto e Envenenado por 3 rodadas." },

  // CUSTO 4
  { id: "antidoto_absoluto", name: "Antídoto Absoluto", category: "Fármaco", cost: 4, slots: 0.5, action: "Ação Bônus", description: "Cura Envenenado e qualquer veneno até custo 4 (CD 45) ou 1° Grau." },
  { id: "elixir_vida", name: "Elixir da Vida", category: "Espiritual", cost: 4, slots: 0.5, action: "Ação Bônus", description: "Gasta todos os DVs somando 2x CON em cada; concede vantagem e +5 em Fortitude/Integridade na cena." },
  { id: "laco_da_vida", name: "Laço da Vida", category: "Acessório", cost: 4, slots: 0.5, action: "Passivo", description: "Anula morte iminente curando 50% PV (recebe 1 Exaustão e o laço se destrói)." },
  { id: "lagrima_shinigami", name: "Lágrima de Shinigami (CD 45)", category: "Mistura", cost: 4, slots: 0.5, action: "Ação Bônus", description: "Contato (Fortitude CD 45): perde 2d10 PV, -4 Defesa e +2 PE de custo na cena (Amedrontado/Exposto)." },
  { id: "simbolo_vida_absoluta", name: "Símbolo de Vida Absoluta", category: "Talismã", cost: 4, slots: 0.5, action: "Ação Livre", description: "Destrói o talismã para curar TODOS os PV até o máximo e ganhar PV temporários = 3× Nível.", consumableEffect: { resource: "hp", fullHp: true, tempHpPerLevel: 3 } },
  { id: "talisma_apice", name: "Talismã do Ápice", category: "Talismã", cost: 4, slots: 0.5, action: "Ação Livre", description: "Eleva um atributo à escolha para 30 durante 1 minuto (10 rodadas) e se quebra." },
];

export const ALL_SPECIAL_ITEMS: SpecialItemDef[] = [
  ...SPECIAL_ITEMS_LOW,
  ...SPECIAL_ITEMS_HIGH,
  ...COOK_MEALS,
];

/**
 * Detecta automaticamente se um item no inventário é consumível com recuperação direta
 */
export function detectConsumableEffect(name: string, description = ""): ConsumableEffect | null {
  const n = name.toLowerCase();
  const d = description.toLowerCase();

  // Match direto pelo catálogo
  const found = ALL_SPECIAL_ITEMS.find((it) => it.name.toLowerCase() === n && it.consumableEffect);
  if (found?.consumableEffect) return found.consumableEffect;

  if (n.includes("pérola") || n.includes("perola") || n.includes("terço de pérolas")) {
    const numMatch = d.match(/(\d+)\s*(?:pontos de energia|pe)/i);
    return { resource: "pe", amount: numMatch ? parseInt(numMatch[1], 10) : 3 };
  }
  if (n.includes("mix energético") || n.includes("mix energetico")) {
    const numMatch = d.match(/(\d+)\s*(?:pontos de estamina|estamina)/i);
    return { resource: "stamina", amount: numMatch ? parseInt(numMatch[1], 10) : 3 };
  }
  if (n.includes("símbolo de vida absoluta") || n.includes("simbolo de vida absoluta")) {
    return { resource: "hp", fullHp: true, tempHpPerLevel: 3 };
  }
  if (n.includes("símbolo da vida") || n.includes("símbolo de vida")) {
    const numMatch = d.match(/(\d+)\s*(?:pontos de vida|pv)/i);
    return { resource: "hp", amount: numMatch ? parseInt(numMatch[1], 10) : 10 };
  }

  return null;
}

export function applyConsumableUse<
  T extends {
    level: number;
    hp: { current: number; max: number; temp: number };
    energy: { current: number; max: number; temp: number };
    inventory: { id: string; name: string; quantity: number; slots: number; cost: string; description: string }[];
  }
>(prev: T, itemIndex: number, effect: ConsumableEffect): { next: T; feedback: string } {
  const item = prev.inventory[itemIndex];
  if (!item) return { next: prev, feedback: "" };

  const nextInventory =
    item.quantity > 1
      ? prev.inventory.map((it, i) => (i === itemIndex ? { ...it, quantity: it.quantity - 1 } : it))
      : prev.inventory.filter((_, i) => i !== itemIndex);

  let nextHp = prev.hp;
  let nextEnergy = prev.energy;
  let feedback = "";

  if (effect.resource === "hp") {
    if (effect.fullHp) {
      const tempGain = (prev.level || 1) * (effect.tempHpPerLevel || 0);
      nextHp = {
        ...prev.hp,
        current: prev.hp.max,
        temp: Math.max(prev.hp.temp, tempGain),
      };
      feedback = `${item.name} usado: PV restaurado ao máximo (${prev.hp.max}) + ${tempGain} PV temporários!`;
    } else {
      const heal = effect.amount || 0;
      const newVal = Math.min(prev.hp.max, prev.hp.current + heal);
      nextHp = { ...prev.hp, current: newVal };
      feedback = `${item.name} usado: +${heal} PV (${newVal}/${prev.hp.max})!`;
    }
  } else {
    const gain = effect.amount || 0;
    const newVal = Math.min(prev.energy.max, prev.energy.current + gain);
    nextEnergy = { ...prev.energy, current: newVal };
    const label = effect.resource === "stamina" ? "Estamina" : "PE";
    feedback = `${item.name} usado: +${gain} ${label} (${newVal}/${prev.energy.max})!`;
  }

  return {
    next: {
      ...prev,
      hp: nextHp,
      energy: nextEnergy,
      inventory: nextInventory,
    },
    feedback,
  };
}
