import { EnchantmentDef } from "./enchantments";

export const SHIELD_ENCHANTMENTS: EnchantmentDef[] = [
  { id: "avassalador", name: "Avassalador", target: "Escudo", prerequisite: "Possuir Destruidor", description: "Se usado para atacar, o dano do escudo conta 3 níveis acima." },
  { id: "bloqueador", name: "Bloqueador", target: "Escudo", description: "Aliados a até 1,5m atrás de você recebem Meia Cobertura." },
  { id: "destruidor", name: "Destruidor", target: "Escudo", prerequisite: "Possuir Espinhoso", description: "Se usado para atacar, o dano do escudo conta 2 níveis acima." },
  { id: "disco", name: "Disco", target: "Escudo", prerequisite: "Escudo Leve ou Médio", description: "Recebe o traço Arremesso (6/18m)." },
  { id: "espinhoso", name: "Espinhoso", target: "Escudo", description: "Se usado para atacar, o dano do escudo conta 1 nível acima." },
  { id: "esponja", name: "Esponja", target: "Escudo", description: "Reação ao cair ou sofrer dano de estrutura: reduz em 10 (15 no 2º Grau, 20 no 1º Grau)." },
  { id: "expansao_de_escudo", name: "Expansão de Escudo", target: "Escudo", description: "Ação Bônus: estende os benefícios do escudo para 1 aliado a até 1,5m." },
  { id: "intangivel", name: "Intangível", target: "Escudo", description: "Não ocupa a mão para habilidades (embora não permita segurar outro objeto)." },
  { id: "isolante_escudo", name: "Isolante", target: "Escudo", description: "A RD do escudo também se aplica a 1 tipo de dano elemental escolhido." },
  { id: "polido", name: "Polido", target: "Escudo", description: "Reduz a penalidade de Destreza do escudo em 2." },
  { id: "reforcado", name: "Reforçado", target: "Escudo", description: "+2 de Redução de Dano (RD) adicional contra dano físico." },
];

export const UNIFORM_ENCHANTMENTS: EnchantmentDef[] = [
  { id: "aeronauta", name: "Aeronauta", target: "Uniforme", description: "Reação ao cair: plana caindo apenas 6m por turno." },
  { id: "ajustado", name: "Ajustado", target: "Uniforme", description: "Reduz penalidade do uniforme em 1 (ou +2 em Furtividade se penalidade for 0)." },
  { id: "blindado", name: "Blindado", target: "Uniforme", description: "Aumenta a Defesa concedida pelo uniforme em +2." },
  { id: "distorcivo", name: "Distorcivo", target: "Uniforme", usesCharges: true, description: "Cargas (= BT): 1x/turno Ação Livre teletransporta para ponto visível em até 6m sem ataque de oportunidade." },
  { id: "escaldante", name: "Escaldante", target: "Uniforme", description: "Criatura agarrada/agarrando você sofre ⌊BT/2⌋d6 de perda de vida por turno (TR reduz à metade)." },
  { id: "estimulante", name: "Estimulante", target: "Uniforme", usesCharges: true, description: "Cargas (= BT): Reação + 1 carga garante vantagem em TR de Fortitude, Reflexos ou Vontade." },
  { id: "furtivo", name: "Furtivo", target: "Uniforme", description: "Concede bônus em Furtividade igual ao custo do uniforme." },
  { id: "impulso", name: "Impulso", target: "Uniforme", usesCharges: true, prerequisite: "Possuir Propulsor", description: "Cargas (= BT): move o dobro do deslocamento em linha causando 1d10 por 6m (TR Reflexos metade)." },
  { id: "isolante_uniforme", name: "Isolante", target: "Uniforme", description: "Concede 5 de RD contra dano Queimante e Congelante." },
  { id: "marcial", name: "Marcial", target: "Uniforme", description: "+2 em testes para realizar manobras." },
  { id: "material_pesado", name: "Material Pesado", target: "Uniforme", prerequisite: "Revestimento Médio ou Robusto", description: "+2 em Testes de Resistência de Fortitude." },
  { id: "propulsor", name: "Propulsor", target: "Uniforme", description: "Concede +3 metros de Deslocamento adicional enquanto vestir." },
  { id: "repulsor", name: "Repulsor", target: "Uniforme", usesCharges: true, prerequisite: "2° Grau ou superior", description: "Cargas (= BT): Reação a ataque corpo a corpo empurra criaturas a 1,5m por 3m (TR Fortitude metade)." },
  { id: "resiliente", name: "Resiliente", target: "Uniforme", description: "5 de RD contra 1 tipo de dano escolhido (10 de RD no Grau Especial; exceto físico, alma ou força)." },
  { id: "revestido_espinhos", name: "Revestido com Espinhos", target: "Uniforme", description: "Atacante corpo a corpo adjacente faz TR Fortitude ou sofre (BT)d6 + CON perfurante." },
  { id: "ricochete", name: "Ricochete", target: "Uniforme", usesCharges: true, description: "20% de chance de falha contra ataques à distância; gastar 1 carga (Reação) aumenta para 50% até seu próximo turno." },
];
