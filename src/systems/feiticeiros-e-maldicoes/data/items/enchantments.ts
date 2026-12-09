/**
 * Encantamentos de Ferramentas Amaldiçoadas - Livro Base v2.5 (p. 154–160)
 */

export type ToolGrade = "4° Grau" | "3° Grau" | "2° Grau" | "1° Grau" | "Grau Especial";
export type ToolTargetType = "Arma" | "Escudo" | "Uniforme";

export interface ToolGradeProgression {
  grade: ToolGrade;
  weaponDamageBonus: number;
  shieldRdBonus: number;
  cumulativeWeaponSlots: number;
  cumulativeShieldSlots: number;
  cumulativeUniformSlots: number;
  hasUniqueAbility: boolean;
  craftMinBT: number;
  craftDC: number;
}

export const TOOL_GRADES: ToolGrade[] = [
  "4° Grau",
  "3° Grau",
  "2° Grau",
  "1° Grau",
  "Grau Especial",
];

export const TOOL_GRADE_PROGRESSION: Record<ToolGrade, ToolGradeProgression> = {
  "4° Grau": {
    grade: "4° Grau",
    weaponDamageBonus: 1,
    shieldRdBonus: 1,
    cumulativeWeaponSlots: 0,
    cumulativeShieldSlots: 0,
    cumulativeUniformSlots: 1,
    hasUniqueAbility: false,
    craftMinBT: 2,
    craftDC: 20,
  },
  "3° Grau": {
    grade: "3° Grau",
    weaponDamageBonus: 2,
    shieldRdBonus: 2,
    cumulativeWeaponSlots: 1,
    cumulativeShieldSlots: 1,
    cumulativeUniformSlots: 2,
    hasUniqueAbility: false,
    craftMinBT: 3,
    craftDC: 25,
  },
  "2° Grau": {
    grade: "2° Grau",
    weaponDamageBonus: 3,
    shieldRdBonus: 3,
    cumulativeWeaponSlots: 2,
    cumulativeShieldSlots: 2,
    cumulativeUniformSlots: 3,
    hasUniqueAbility: false,
    craftMinBT: 4,
    craftDC: 30,
  },
  "1° Grau": {
    grade: "1° Grau",
    weaponDamageBonus: 4,
    shieldRdBonus: 4,
    cumulativeWeaponSlots: 4,
    cumulativeShieldSlots: 3,
    cumulativeUniformSlots: 4,
    hasUniqueAbility: false,
    craftMinBT: 5,
    craftDC: 35,
  },
  "Grau Especial": {
    grade: "Grau Especial",
    weaponDamageBonus: 5,
    shieldRdBonus: 5,
    cumulativeWeaponSlots: 4,
    cumulativeShieldSlots: 3,
    cumulativeUniformSlots: 4,
    hasUniqueAbility: true,
    craftMinBT: 6,
    craftDC: 45,
  },
};

export interface EnchantmentDef {
  id: string;
  name: string;
  target: ToolTargetType;
  usesCharges?: boolean;
  prerequisite?: string;
  description: string;
}

export const WEAPON_ENCHANTMENTS: EnchantmentDef[] = [
  { id: "afiada", name: "Afiada", target: "Arma", prerequisite: "Dano cortante ou perfurante", description: "Recebe Fatal d8 (ou aumenta o dado em 1 nível se já possuir)." },
  { id: "amplificadora", name: "Amplificadora", target: "Arma", description: "Após atacar com esta arma, soma ⌊BT/2⌋ dados de dano no próximo Feitiço ou Técnica Marcial até o fim do próximo turno." },
  { id: "armazenadora", name: "Armazenadora", target: "Arma", description: "Armazena até 5 PE durante um descanso longo para recuperar enquanto empunhada." },
  { id: "balanceada", name: "Balanceada", target: "Arma", description: "+2 em testes de manobras enquanto empunhar a arma." },
  { id: "canalizadora", name: "Canalizadora", target: "Arma", description: "Aumenta sua CD Amaldiçoada em +2 enquanto empunhar a arma." },
  { id: "cano_alongado", name: "Cano Alongado", target: "Arma", prerequisite: "Arma à distância", description: "Aumenta o alcance da arma em 1/4 do total em metros." },
  { id: "certeira", name: "Certeira", target: "Arma", prerequisite: "Incompatível com Destruidora", description: "Reduz a margem de crítico da arma em 1." },
  { id: "compartimento", name: "Compartimento", target: "Arma", description: "Armazena 1 óleo ou veneno e permite aplicar como Ação Livre em combate." },
  { id: "complementar", name: "Complementar", target: "Arma", description: "+2 na CD de Especialização e de Estilo Marcial enquanto empunhada." },
  { id: "cruel", name: "Cruel", target: "Arma", description: "+3 em rolagens de dano com a arma." },
  { id: "defensora", name: "Defensora", target: "Arma", prerequisite: "Arma corpo a corpo", description: "Recebe o traço Aparar (ou +1 no bônus de Defesa de Aparar se já possuir)." },
  { id: "destruidora", name: "Destruidora", target: "Arma", prerequisite: "Incompatível com Certeira", description: "Causa 1 dado de dano adicional em acertos críticos." },
  { id: "discreta", name: "Discreta", target: "Arma", description: "+5 em Furtividade e Prestidigitação para ocultar a arma." },
  { id: "drenadora", name: "Drenadora", target: "Arma", description: "1x/turno ao matar criatura com energia, ganha PE temporários = 2 × Grau (2 a 10)." },
  { id: "elemental", name: "Elemental", target: "Arma", prerequisite: "2° Grau ou superior", description: "Converte permanentemente o tipo de dano da arma para um elemento escolhido." },
  { id: "harmonizada", name: "Harmonizada", target: "Arma", description: "Ao acertar crítico, reduz em 1 o custo em PE/Estamina da próxima habilidade até o fim do próximo turno." },
  { id: "horrenda", name: "Horrenda", target: "Arma", prerequisite: "Já possuir outro encantamento", description: "Habilidades que causam Abalado/Amedrontado têm CD aumentada pelo bônus da arma." },
  { id: "longa", name: "Longa", target: "Arma", prerequisite: "Arma corpo a corpo", description: "Aumenta o alcance da arma em 1,5 metros." },
  { id: "otimizada", name: "Otimizada", target: "Arma", description: "Saque como Ação Livre e +2 em Iniciativa enquanto empunhada." },
  { id: "penetrante", name: "Penetrante", target: "Arma", description: "Ignora Redução de Dano (RD) igual ao seu Bônus de Treinamento (BT)." },
  { id: "poderosa", name: "Poderosa", target: "Arma", prerequisite: "Possuir Cruel", description: "+2 adicional nas rolagens de dano da arma." },
  { id: "potente", name: "Potente", target: "Arma", prerequisite: "1° Grau ou superior", description: "Adiciona +1 dado de dano ao dano padrão da arma." },
  { id: "precisa", name: "Precisa", target: "Arma", description: "+2 em jogadas de ataque com a arma." },
  { id: "reluzente", name: "Reluzente", target: "Arma", description: "+2 para Fintar; crítico força TR ou Desprevenida/Cega (-5 Furtividade no claro)." },
  { id: "retorno", name: "Retorno", target: "Arma", prerequisite: "Arma de arremesso", description: "Retorna para a mão do portador imediatamente após o ataque." },
  { id: "sintonizada", name: "Sintonizada", target: "Arma", prerequisite: "2° Grau ou superior", description: "Após causar dano elemental com Feitiço/Aptidão, ataques causam +1d8 daquele elemento até o próximo turno." },
];
