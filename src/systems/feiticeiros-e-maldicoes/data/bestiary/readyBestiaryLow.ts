import { EnemyTier, EnemySize } from "./enemyGeneratorV25";
import { EnemyOriginId } from "./enemyTraitsAndOrigins";

export interface ReadyThreatAttack {
  name: string;
  attackBonus: number;
  damage: string;
  range?: string;
  damageType?: string;
}

export interface ReadyThreatPreset {
  id: string;
  name: string;
  sourceVersion: "v0.6";
  grade: string;
  nd: number;
  tier: EnemyTier;
  size: EnemySize;
  originId: EnemyOriginId;
  hp: number;
  pe: number;
  defense: number;
  movement: number;
  attributes: { FOR: number; DEX: number; CON: number; INT: number; SAB: number; PRE: number };
  attacks: ReadyThreatAttack[];
  traits: string;
  description: string;
}

export const READY_BESTIARY_LOW: ReadyThreatPreset[] = [
  {
    id: "v06_barata_amaldicoada",
    name: "Barata Amaldiçoada",
    sourceVersion: "v0.6",
    grade: "4° Grau",
    nd: 1,
    tier: "Lacaio",
    size: "Pequeno",
    originId: "maldicao",
    hp: 10,
    pe: 0,
    defense: 8,
    movement: 9,
    attributes: { FOR: 6, DEX: 10, CON: 10, INT: 4, SAB: 4, PRE: 2 },
    attacks: [{ name: "Incomodar com Energia", attackBonus: 2, damage: "1d6+2", damageType: "Força" }],
    traits: "Possui 1 Ação. Atenção 7. Acrobacia +0.",
    description: "Barata deformada e maior do que o comum; ameaça menor para estudantes iniciantes.",
  },
  {
    id: "v06_rato_toxico",
    name: "Rato Tóxico",
    sourceVersion: "v0.6",
    grade: "4° Grau",
    nd: 1,
    tier: "Lacaio",
    size: "Pequeno",
    originId: "maldicao",
    hp: 10,
    pe: 0,
    defense: 8,
    movement: 9,
    attributes: { FOR: 6, DEX: 8, CON: 8, INT: 4, SAB: 4, PRE: 2 },
    attacks: [{ name: "Roer Tóxico", attackBonus: 2, damage: "1d4+3", damageType: "Ácido" }],
    traits: "Possui 1 Ação. Atenção 7. Acrobacia -1.",
    description: "Rato distorcido e coberto de bolhas ácidas com dentes afiados.",
  },
  {
    id: "v06_sapo_venenoso",
    name: "Sapo Venenoso",
    sourceVersion: "v0.6",
    grade: "4° Grau",
    nd: 1,
    tier: "Lacaio",
    size: "Pequeno",
    originId: "maldicao",
    hp: 10,
    pe: 0,
    defense: 8,
    movement: 9,
    attributes: { FOR: 8, DEX: 6, CON: 8, INT: 4, SAB: 4, PRE: 2 },
    attacks: [{ name: "Língua Venenosa", attackBonus: 2, damage: "2d3+1", range: "4,5m", damageType: "Venenoso" }],
    traits: "Possui 1 Ação. Atenção 7. Atletismo -1.",
    description: "Anfíbio grotesco de coloração exótica que chicoteia com língua venenosa.",
  },
  {
    id: "v06_cria_aranha",
    name: "Cria de Aranha",
    sourceVersion: "v0.6",
    grade: "4° Grau",
    nd: 2,
    tier: "Lacaio",
    size: "Pequeno",
    originId: "maldicao",
    hp: 20,
    pe: 0,
    defense: 9,
    movement: 9,
    attributes: { FOR: 8, DEX: 12, CON: 8, INT: 4, SAB: 4, PRE: 2 },
    attacks: [{ name: "Mordida Serrada", attackBonus: 3, damage: "1d6+5", damageType: "Perfurante" }],
    traits: "Possui 1 Ação. Atenção 7. Acrobacia +2.",
    description: "Cria aracnídea amaldiçoada com presas serradas e agilidade surpreendente.",
  },
  {
    id: "v06_macaco_amaldicoado",
    name: "Macaco Amaldiçoado",
    sourceVersion: "v0.6",
    grade: "3° Grau",
    nd: 5,
    tier: "Comum",
    size: "Médio",
    originId: "maldicao",
    hp: 175,
    pe: 10,
    defense: 16,
    movement: 12,
    attributes: { FOR: 18, DEX: 16, CON: 16, INT: 8, SAB: 6, PRE: 6 },
    attacks: [{ name: "Soco Devastador", attackBonus: 11, damage: "2d10+9", damageType: "Impacto" }],
    traits: "Possui 2 Ações. Vantagem Braçal: 1x/rodada tem Vantagem em Agarrar (Atletismo +11). Causa vantagem em alvos agarrados.",
    description: "Maldição símia musculosa com um par adicional de braços para imobilização.",
  },
  {
    id: "v06_sapo_gigante",
    name: "Sapo Gigante",
    sourceVersion: "v0.6",
    grade: "3° Grau",
    nd: 5,
    tier: "Comum",
    size: "Grande",
    originId: "maldicao",
    hp: 145,
    pe: 10,
    defense: 18,
    movement: 9,
    attributes: { FOR: 20, DEX: 16, CON: 16, INT: 8, SAB: 6, PRE: 6 },
    attacks: [
      { name: "Perfurar com Língua", attackBonus: 11, damage: "3d6+10", range: "4,5m", damageType: "Perfurante" },
      { name: "Esmagar (TR Reflexos CD 17)", attackBonus: 11, damage: "2d10+9", range: "9m", damageType: "Impacto" },
    ],
    traits: "Possui 2 Ações. Saltos Longos: Salta o dobro da distância normal.",
    description: "Sapo amaldiçoado colossal que dispara a língua como lança e esmaga presas com saltos.",
  },
  {
    id: "v06_gafanhoto_amaldicoado",
    name: "Gafanhoto Amaldiçoado",
    sourceVersion: "v0.6",
    grade: "2° Grau",
    nd: 10,
    tier: "Lacaio",
    size: "Médio",
    originId: "maldicao",
    hp: 100,
    pe: 0,
    defense: 20,
    movement: 12,
    attributes: { FOR: 20, DEX: 16, CON: 20, INT: 6, SAB: 6, PRE: 8 },
    attacks: [
      { name: "Soco de Gafanhoto", attackBonus: 12, damage: "2d12+10", damageType: "Impacto" },
      { name: "Perfuração com Abdômen", attackBonus: 12, damage: "2d10+12", range: "3m", damageType: "Perfurante" },
    ],
    traits: "Possui 2 Ações. Disparo de Muco (7,5m, TR Reflexos CD 20 ou Cego 1 turno). Fisiologia de Gafanhoto: pula o dobro.",
    description: "Maldição humanoide de quatro braços nascida do medo de pragas de gafanhotos.",
  },
  {
    id: "v06_portador_dedo",
    name: "Portador de Dedo",
    sourceVersion: "v0.6",
    grade: "Grau Especial",
    nd: 16,
    tier: "Comum",
    size: "Médio",
    originId: "maldicao",
    hp: 505,
    pe: 32,
    defense: 31,
    movement: 12,
    attributes: { FOR: 20, DEX: 20, CON: 18, INT: 12, SAB: 10, PRE: 10 },
    attacks: [
      { name: "Soco Brutal", attackBonus: 33, damage: "5d10+34", damageType: "Impacto" },
      { name: "Disparo de Energia Crua", attackBonus: 33, damage: "5d12+29", range: "12m", damageType: "Força" },
    ],
    traits: "Possui 5 Ações. Regeneração Amaldiçoada (2x/rodada: cura 30 PV). Presença Perturbadora (3m, TR Vontade CD 30 ou Amedrontado/Abalado).",
    description: "Maldição de Grau Especial nascida ao devorar um dedo de Sukuna; domina energia bruta implacável.",
  },
];
