export type SpecialItemCategory =
  | "Fármaco"
  | "Espiritual"
  | "Talismã"
  | "Mistura"
  | "Acessório"
  | "Refeição (Cozinheiro)";

export interface ConsumableEffect {
  resource: "hp" | "pe" | "stamina";
  amount?: number;
  fullHp?: boolean;
  tempHpPerLevel?: number;
}

export interface SpecialItemDef {
  id: string;
  name: string;
  category: SpecialItemCategory;
  cost: 1 | 2 | 3 | 4;
  slots: number;
  action: string;
  description: string;
  consumableEffect?: ConsumableEffect;
}

export const SPECIAL_ITEMS_LOW: SpecialItemDef[] = [
  // CUSTO 1
  { id: "antidoto_simples", name: "Antídoto Simples", category: "Fármaco", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Cura condição Envenenado e venenos de custo 1 (CD 15) ou 4° Grau." },
  { id: "brinco_comunicacao", name: "Brinco da Comunicação", category: "Acessório", cost: 1, slots: 0.5, action: "Passivo", description: "Sintoniza até 6 pessoas para comunicação mental em até 30m." },
  { id: "chaveiro_canalizador", name: "Chaveiro Canalizador", category: "Acessório", cost: 1, slots: 0.5, action: "Passivo", description: "Aumenta sua CD Amaldiçoada em +1 enquanto equipado." },
  { id: "injecao_estimulante", name: "Injeção Estimulante", category: "Fármaco", cost: 1, slots: 0.5, action: "Ação Bônus", description: "1 carga: concede +2 em todas as rolagens de perícia de 1 atributo por 10 minutos." },
  { id: "mix_energetico_pequeno", name: "Mix Energético Pequeno", category: "Fármaco", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Recupera 3 pontos de Estamina.", consumableEffect: { resource: "stamina", amount: 3 } },
  { id: "oleo_amolador", name: "Óleo Amolador", category: "Mistura", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Aplica em até 2 armas: concede traço Mortal d6 por 1 dia." },
  { id: "oleo_flamejante", name: "Óleo Flamejante", category: "Mistura", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Aplica em até 2 armas: concede traço Modular Queimante por 10 minutos." },
  { id: "perola_carregada", name: "Pérola Carregada", category: "Espiritual", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Consome a pérola para recuperar 3 Pontos de Energia Amaldiçoada (PE).", consumableEffect: { resource: "pe", amount: 3 } },
  { id: "remedio_simples", name: "Remédio Simples", category: "Fármaco", cost: 1, slots: 0.5, action: "Ação Comum", description: "Permite gastar até 4 Dados de Vida imediatamente para se curar." },
  { id: "simbolo_da_vida", name: "Símbolo da Vida", category: "Talismã", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Destrói o talismã para curar 10 Pontos de Vida.", consumableEffect: { resource: "hp", amount: 10 } },
  { id: "talisma_barreira", name: "Talismã de Barreira", category: "Talismã", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Invoca 4 paredes de barreira (15 PV cada, 1,5m cada)." },
  { id: "veneno_debilitante", name: "Veneno Debilitante (CD 15)", category: "Mistura", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Contato (Fortitude CD 15): reduz deslocamento do alvo pela metade." },
  { id: "veneno_intenso", name: "Veneno Intenso (CD 15)", category: "Mistura", cost: 1, slots: 0.5, action: "Ação Bônus", description: "Contato (Fortitude CD 15): alvo fica Envenenado por 1 rodada." },

  // CUSTO 2
  { id: "amuleto_vislumbre", name: "Amuleto do Vislumbre", category: "Acessório", cost: 2, slots: 0.5, action: "Passivo", description: "Visão no escuro 9m e +2 em Percepção (1x/dia vê de olhos fechados por 1 min)." },
  { id: "antidoto_intermediario", name: "Antídoto Intermediário", category: "Fármaco", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Cura Envenenado e venenos até custo 2 (CD 25) ou 3° Grau." },
  { id: "apanhador_saude", name: "Apanhador de Saúde", category: "Acessório", cost: 2, slots: 0.5, action: "Passivo", description: "+1 de cura por dado recebido (limite ⌊Nível/2⌋)." },
  { id: "bracelete_vigor", name: "Bracelete do Vigor", category: "Acessório", cost: 2, slots: 0.5, action: "Passivo", description: "Aumenta seus Pontos de Vida Máximos em +10 enquanto equipado." },
  { id: "conjunto_perolas", name: "Conjunto de Pérolas Carregadas", category: "Espiritual", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Consome o conjunto para recuperar 6 Pontos de Energia Amaldiçoada (PE).", consumableEffect: { resource: "pe", amount: 6 } },
  { id: "faixa_foco", name: "Faixa de Foco", category: "Acessório", cost: 2, slots: 0.5, action: "Passivo", description: "+2 em testes de concentração (1x/dia mantém automaticamente)." },
  { id: "injecao_adrenalina", name: "Injeção de Adrenalina", category: "Fármaco", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Reduz Exaustão em 1 nível até o final da cena." },
  { id: "mix_energetico_medio", name: "Mix Energético Médio", category: "Fármaco", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Recupera 6 pontos de Estamina.", consumableEffect: { resource: "stamina", amount: 6 } },
  { id: "pulseira_magistral", name: "Pulseira Magistral", category: "Acessório", cost: 2, slots: 0.5, action: "Passivo", description: "Torna você Treinado em 1 perícia à escolha enquanto equipada." },
  { id: "remedio_intermediario", name: "Remédio Intermediário", category: "Fármaco", cost: 2, slots: 0.5, action: "Ação Comum", description: "Permite gastar até 8 Dados de Vida imediatamente para se curar." },
  { id: "simbolo_vida_florescente", name: "Símbolo de Vida Florescente", category: "Talismã", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Destrói o talismã para curar 25 Pontos de Vida.", consumableEffect: { resource: "hp", amount: 25 } },
  { id: "talisma_barreira_sup", name: "Talismã de Barreira Superior", category: "Talismã", cost: 2, slots: 0.5, action: "Bônus / Reação", description: "Invoca 4 paredes de barreira (25 PV cada, 1,5m cada)." },
  { id: "veneno_desnorteante", name: "Veneno Desnorteante (CD 25)", category: "Mistura", cost: 2, slots: 0.5, action: "Ação Bônus", description: "Contato (Fortitude CD 25): alvo fica Desprevenido por 1 rodada." },
];

export const COOK_MEALS: SpecialItemDef[] = [
  { id: "refeicao_energetica", name: "Refeição Energética", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Concede PE temporários igual ao Bônus de Treinamento (BT) do cozinheiro até o próximo descanso longo." },
  { id: "refeicao_leve", name: "Refeição Leve", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Aumenta o Deslocamento em +3m por grau do cozinheiro (3m/6m/9m/12m/15m) até o próximo descanso longo." },
  { id: "refeicao_nutritiva", name: "Refeição Nutritiva", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Concede +2 em ⌊BT/2⌋ Testes de Resistência até o próximo descanso longo." },
  { id: "refeicao_picante", name: "Refeição Picante", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Concede +2 em jogadas de ataque até o próximo descanso longo." },
  { id: "refeicao_reforcada", name: "Refeição Reforçada", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Concede +2 na Defesa até o próximo descanso longo." },
  { id: "refeicao_refrescante", name: "Refeição Refrescante", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Permite escolher 1 teste para realizar com Vantagem até o próximo descanso longo." },
  { id: "refeicao_revigorante", name: "Refeição Revigorante", category: "Refeição (Cozinheiro)", cost: 1, slots: 0.5, action: "Descanso", description: "Concede +5 PV temporários por grau do cozinheiro (5/10/15/20/25) até o próximo descanso longo." },
];
