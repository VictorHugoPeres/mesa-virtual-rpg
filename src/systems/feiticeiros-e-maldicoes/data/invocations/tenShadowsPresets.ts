import { InvocationGrade, InvocationType } from "./invocationRules";

export interface InvocationAttackAction {
  name: string;
  attackBonus?: number;
  damageFormula: string;
  range?: string;
}

export interface InvocationPreset {
  id: string;
  name: string;
  sourceTechnique: string;
  invocationType: InvocationType;
  grade: InvocationGrade;
  peCost: number;
  hp: number;
  defense: number;
  movement: number;
  attributes: {
    FOR: number;
    DEX: number;
    CON: number;
    INT: number;
    SAB: number;
    PRE: number;
  };
  btStage?: number; // Usado para os estágios da Rika (+2 a +6)
  actionsAndTraits: string;
  attacks?: InvocationAttackAction[];
}

export const TEN_SHADOWS_PRESETS: InvocationPreset[] = [
  {
    id: "dez_sombras_cao_divino",
    name: "Cão Divino (Branco / Negro)",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 2,
    hp: 25,
    defense: 19,
    movement: 10.5,
    attributes: { FOR: 12, DEX: 16, CON: 10, INT: 8, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Mordida [Complexa]: Alcance 1,5m, +5 para acertar, 2d8+3 perfurante.\n\nCARACTERÍSTICAS:\n• Alcateia: +2 no acerto se houver outro shikigami a 1,5m do alvo.\n• Perícias: Reflexos +5, Ataque Corpo a Corpo +5.",
    attacks: [{ name: "Mordida", attackBonus: 5, damageFormula: "2d8+3", range: "1,5m" }],
  },
  {
    id: "dez_sombras_nue",
    name: "Nue",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 3,
    hp: 25,
    defense: 19,
    movement: 10.5,
    attributes: { FOR: 12, DEX: 16, CON: 10, INT: 8, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Rasante Elétrico [Complexa]: Alcance 3m, +5 para acertar, 2d8+3 chocante.\n\nCARACTERÍSTICAS:\n• Alado (Voo 10,5m) e Montaria.\n• Perícias: Reflexos +5, Ataque Corpo a Corpo +5.",
    attacks: [{ name: "Rasante Elétrico", attackBonus: 5, damageFormula: "2d8+3", range: "3m" }],
  },
  {
    id: "dez_sombras_sapo",
    name: "Sapo",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 3,
    hp: 25,
    defense: 18,
    movement: 9,
    attributes: { FOR: 16, DEX: 14, CON: 10, INT: 6, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Segurar [Simples]: Língua a 9m, Ataque vs Atletismo (Agarrado).\n• Arremessar [Complexa]: Arremessa alvo agarrado até 6m, 2d6+3 impacto + TR Reflexos (Caído).\n• Fora de Risco [Reação]: Puxa aliado em 4,5m negando ataque (Reflexos vs acerto).\n• Perícias: Reflexos +4, Ataque Corpo a Corpo +5.",
    attacks: [{ name: "Arremessar", attackBonus: 5, damageFormula: "2d6+3", range: "6m" }],
  },
  {
    id: "dez_sombras_grande_serpente",
    name: "Grande Serpente",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 4,
    hp: 25,
    defense: 19,
    movement: 10.5,
    attributes: { FOR: 14, DEX: 16, CON: 10, INT: 6, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Entrelaçar [Simples]: Agarra alvo (escapa contra Acrobacia da serpente).\n• Mordida [Complexa]: Alcance 3m, +5 para acertar, 2d8+3 perfurante.\n\nCARACTERÍSTICAS:\n• Flexível (+2 Acrobacia) e Grande.\n• Perícias: Acrobacia +7, Reflexos +5, Ataque Corpo a Corpo +5.",
    attacks: [{ name: "Mordida", attackBonus: 5, damageFormula: "2d8+3", range: "3m" }],
  },
  {
    id: "dez_sombras_elefante_maximo",
    name: "Elefante Máximo",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "3° Grau",
    peCost: 7,
    hp: 80,
    defense: 22,
    movement: 6,
    attributes: { FOR: 18, DEX: 7, CON: 20, INT: 6, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Golpe com Tromba [Complexa]: Alcance 3m, +6 para acertar, 2d12+4 impacto.\n• Torrente de Água [Complexa]: Alcance 12m, TR Fortitude, 2d10+4 impacto (metade em sucesso) e empurra 4,5m.\n\nCARACTERÍSTICAS:\n• Defesa Alternativa (CON), Grande, Robustez (+10 PV).\n• Perícias: Atletismo +6, Fortitude +7, Ataque Corpo a Corpo +6.",
    attacks: [
      { name: "Golpe com Tromba", attackBonus: 6, damageFormula: "2d12+4", range: "3m" },
      { name: "Torrente de Água", damageFormula: "2d10+4", range: "12m" },
    ],
  },
  {
    id: "dez_sombras_cervo_circular",
    name: "Cervo Circular",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "2° Grau",
    peCost: 7,
    hp: 70,
    defense: 17,
    movement: 6,
    attributes: { FOR: 14, DEX: 8, CON: 14, INT: 6, SAB: 10, PRE: 20 },
    actionsAndTraits:
      "AÇÕES:\n• Cura Concentrada [Complexa]: Cura 1 alvo em 4,5m em 3d10+5 PV.\n• Liberar Energia Reversa [Complexa]: Cura todos em 3m em 2d12+5 PV.\n\nCARACTERÍSTICAS:\n• Fluxo Reverso: Anula energia em objetos a 3m e concede +6 em TR contra técnicas.\n• Grande. Perícias: Medicina +5, Vontade +7.",
    attacks: [
      { name: "Cura Concentrada", damageFormula: "3d10+5", range: "4,5m" },
      { name: "Liberar Energia Reversa", damageFormula: "2d12+5", range: "3m" },
    ],
  },
  {
    id: "dez_sombras_touro_perfurante",
    name: "Touro Perfurante",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "2° Grau",
    peCost: 6,
    hp: 85,
    defense: 17,
    movement: 16.5,
    attributes: { FOR: 24, DEX: 8, CON: 18, INT: 6, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Investida Perfurante [Complexa]: Alcance 1,5m, +9 para acertar, 2d10+7 perfurante (+1d10 por cada 3m em linha reta).\n\nCARACTERÍSTICAS:\n• Movimento Alternativo (FOR), Grande.\n• Perícias: Atletismo +9, Fortitude +6, Ataque Corpo a Corpo +9.",
    attacks: [{ name: "Investida Perfurante", attackBonus: 9, damageFormula: "2d10+7", range: "1,5m" }],
  },
  {
    id: "dez_sombras_mahoraga",
    name: "General Divino Mahoraga",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "Grau Especial",
    peCost: 18,
    hp: 200,
    defense: 26,
    movement: 9,
    attributes: { FOR: 24, DEX: 14, CON: 22, INT: 8, SAB: 12, PRE: 8 },
    actionsAndTraits:
      "AÇÕES:\n• Golpe com Punho [Complexa]: 3m, +9 para acertar, 4d12+7 impacto.\n• Espada da Exterminação [Complexa]: 3m, +9 para acertar, 4d12+7 Energia Reversa ou Força.\n• Regeneração [Complexa]: Recupera 5d10+6 PV.\n\nCARACTERÍSTICAS:\n• Adaptação Defensiva/Ofensiva, Burlar Defesas, Defesa Alternativa (CON), Robustez (+40 PV).\n• Perícias: Atletismo +9, Fortitude +8, Integridade +8, Reflexos +4.",
    attacks: [
      { name: "Golpe com Punho", attackBonus: 9, damageFormula: "4d12+7", range: "3m" },
      { name: "Espada da Exterminação", attackBonus: 9, damageFormula: "4d12+7", range: "3m" },
      { name: "Regeneração", damageFormula: "5d10+6", range: "Próprio" },
    ],
  },
  {
    id: "dez_sombras_totalidade",
    name: "Cão Divino: Totalidade",
    sourceTechnique: "Dez Sombras (Herança)",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 3,
    hp: 35,
    defense: 22,
    movement: 12,
    attributes: { FOR: 12, DEX: 16, CON: 10, INT: 8, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Mordida [Complexa]: Alcance 1,5m, +8 para acertar, 3d8+6 perfurante.\n\nCARACTERÍSTICAS:\n• Herança (surge após perda de um Cão Divino).\n• Alcateia (+4 no acerto com outro shikigami adjacente), Grande.\n• Perícias: Reflexos +8, Ataque Corpo a Corpo +8.",
    attacks: [{ name: "Mordida", attackBonus: 8, damageFormula: "3d8+6", range: "1,5m" }],
  },
  {
    id: "dez_sombras_abismo",
    name: "O Abismo Desconhecido do Poço",
    sourceTechnique: "Dez Sombras (Quimera)",
    invocationType: "Shikigami",
    grade: "4° Grau",
    peCost: 6,
    hp: 50,
    defense: 21,
    movement: 10.5,
    attributes: { FOR: 16, DEX: 16, CON: 10, INT: 8, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Segurar [Simples]: Línguas a 9m, Ataque vs Atletismo (Agarrado).\n• Fora de Risco [Reação]: Puxa aliado em 4,5m negando ataque (Reflexos).\n\nCARACTERÍSTICAS:\n• Quimera (Nue + Sapo), Alado (Voo 10,5m), Grupo (3 sapos; +2 Reflexos/Ataque por sapo vivo além do 1º).",
    attacks: [{ name: "Agarrar com Língua", attackBonus: 5, damageFormula: "1d6", range: "9m" }],
  },
  {
    id: "dez_sombras_tigre_funebre",
    name: "Tigre Fúnebre",
    sourceTechnique: "Dez Sombras",
    invocationType: "Shikigami",
    grade: "2° Grau",
    peCost: 7,
    hp: 80,
    defense: 19,
    movement: 9,
    attributes: { FOR: 20, DEX: 14, CON: 16, INT: 6, SAB: 6, PRE: 6 },
    actionsAndTraits:
      "AÇÕES:\n• Presas Fúnebres [Complexa]: 3m, +7 para acertar, 3d10+5 necrótico.\n• Garras Rápidas [Complexa]: 3m, +7 para acertar, 3d10+5 cortante.\n\nCARACTERÍSTICAS:\n• Arauto do Funeral: Alvo que sofre dano necrótico não pode recuperar metade dos PV perdidos por 1 rodada.\n• Grande. Perícias: Atletismo +7, Fortitude +5, Reflexos +4.",
    attacks: [
      { name: "Presas Fúnebres", attackBonus: 7, damageFormula: "3d10+5", range: "3m" },
      { name: "Garras Rápidas", attackBonus: 7, damageFormula: "3d10+5", range: "3m" },
    ],
  },
  {
    id: "dez_sombras_agito",
    name: "Nue: Totalidade – Besta Quimera: Agito",
    sourceTechnique: "Dez Sombras (Quimera Total)",
    invocationType: "Shikigami",
    grade: "2° Grau",
    peCost: 7,
    hp: 120,
    defense: 27,
    movement: 18,
    attributes: { FOR: 14, DEX: 22, CON: 12, INT: 8, SAB: 6, PRE: 16 },
    actionsAndTraits:
      "AÇÕES:\n• Golpes Eletrificados [Complexa]: 3m, +11 para acertar, 5d10+6 chocante.\n• Cura Concentrada [Complexa]: Cura 5d10+3 PV em 4,5m.\n\nCARACTERÍSTICAS:\n• Regeneração Superior (Reação ao sofrer dano: cura 5d10+3 PV).\n• Grande. Perícias: Acrobacia +11, Reflexos +11, Medicina +8.",
    attacks: [
      { name: "Golpes Eletrificados", attackBonus: 11, damageFormula: "5d10+6", range: "3m" },
      { name: "Cura Concentrada", damageFormula: "5d10+3", range: "4,5m" },
    ],
  },
];
