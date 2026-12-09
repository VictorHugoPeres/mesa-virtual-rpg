/**
 * Origens de Inimigos e Dotes/Características (Grimório das Maldições v2.5, p. 9–15, 64–80)
 */

export type EnemyOriginId =
  | "maldicao"
  | "feiticeiro"
  | "restringido"
  | "restricao_energia"
  | "corpo_amaldicoado";

export interface EnemyOriginDef {
  id: EnemyOriginId;
  name: string;
  shortDesc: string;
  traitsText: string;
}

export const ENEMY_ORIGINS: EnemyOriginDef[] = [
  {
    id: "maldicao",
    name: "Espírito Amaldiçoado (Maldição)",
    shortDesc: "Imaterial, imune a mundanos, regeneração por PE e vulnerável a Energia Reversa.",
    traitsText:
      "• Imaterialidade: Atravessa estruturas sem energia, não respira e é invisível a não-feiticeiros.\n• Imunidades Espirituais: Imune a doenças/venenos mundanos e finalização sem energia.\n• Regeneração Maldita: Gasta 4 PE para curar (Mod CON × 3 a 12 conforme Patamar/BT), 8 PE ferida interna, 10 PE membro.\n• Fraqueza: Vulnerável a Energia Reversa; não se cura com comida/ER.",
  },
  {
    id: "feiticeiro",
    name: "Feiticeiro / Usuário de Maldição",
    shortDesc: "Treinamento Evidente (+BT perícias) e Frutos da Experiência (Aptidões/Talento).",
    traitsText:
      "• Treinamento Evidente: Recebe perícias dominadas adicionais igual ao BT.\n• Frutos da Experiência: Recebe +2 Aptidões adicionais ou +1 Talento geral.\n• Energia Amaldiçoada: Capaz de reforçar golpes e utilizar técnicas inatas ou barreiras.",
  },
  {
    id: "restringido",
    name: "Restrito Celeste (Restringido)",
    shortDesc: "0 PE, Arsenal Vivo, Uso Rápido de itens e imunidade a Domínio em ND 10+.",
    traitsText:
      "• Arsenal Vivo: Porta ferramentas amaldiçoadas sem necessidade de PE.\n• Uso Rápido: Usa 1 item como Ação Livre e outros como Ação Bônus/Rápida.\n• Resiliência Imediata (BT×): Evita desmembramento.\n• ND 10+: Enxerga o traçado da alma/maldições e é imune ao Acerto Garantido de Expansões de Domínio.",
  },
  {
    id: "restricao_energia",
    name: "Restrição de Corpo por Energia",
    shortDesc: "Pontos de Energia dobrados (2× PE), Alcance Irrestrito e Hordas de Fantoches.",
    traitsText:
      "• Estoque Expandido: Pontos de Energia Amaldiçoada dobrados (2× PE).\n• Alcance Irrestrito: Técnicas e aptidões alcançam distâncias quilométricas com visão.\n• Fantoches & Fantoche Supremo: Controla corpos mecânicos em campo usando sua energia.",
  },
  {
    id: "corpo_amaldicoado",
    name: "Corpo Amaldiçoado",
    shortDesc: "Imune a venenos, não respira, Segunda Fase (Troca de Núcleo) e +ND PE.",
    traitsText:
      "• Natureza Artificial: Imune a venenos e não precisa respirar.\n• Troca de Núcleo (Segunda Fase): Ao ativar segunda fase, altera estilo de combate e ganha PV adicional = CON × (BT × 2).\n• Estoque Adicional: +ND em Pontos de Energia máximos.",
  },
];

export interface EnemyDotePreset {
  id: string;
  name: string;
  category: "Dote Geral" | "Aura" | "Barreira / Domínio" | "Sobrevivência";
  summary: string;
}

export const ENEMY_DOTES_PRESETS: EnemyDotePreset[] = [
  {
    id: "dote_aura_nefanda",
    name: "Aura Nefasta",
    category: "Aura",
    summary: "Aura Nefasta: Inimigos que iniciam o turno a 3m fazem TR Vontade ou ficam Amedrontados (1 PE expande para 6m).",
  },
  {
    id: "dote_aura_rompimento",
    name: "Aura de Rompimento (ND 8+)",
    category: "Aura",
    summary: "Aura de Rompimento [Ação Livre]: Inimigos a 3m fazem TR Fortitude ou sofrem 1d6/2d8/3d10 de dano ignorando RD.",
  },
  {
    id: "dote_aura_restricao",
    name: "Aura de Restrição",
    category: "Aura",
    summary: "Aura de Restrição: Soma nível de Aura em Atletismo para agarrar/manter agarrado (1 PE = Vantagem).",
  },
  {
    id: "dote_estimulo",
    name: "Estímulo Amaldiçoado",
    category: "Dote Geral",
    summary: "Estímulo Amaldiçoado: Gasta 1 PE para +50% deslocamento ou até CL PE para +1/PE em Acrobacia/Atletismo.",
  },
  {
    id: "dote_deteccao",
    name: "Detecção Amaldiçoada",
    category: "Dote Geral",
    summary: "Detecção Amaldiçoada [Movimento]: Percepção vs CD do alvo para ignorar desvantagem e bônus defensivos de habilidades.",
  },
  {
    id: "dote_cesta_vime",
    name: "Cesta Oca de Vime (ND 5+)",
    category: "Barreira / Domínio",
    summary: "Cesta Oca de Vime [3 PE, Bônus/Reação]: Anula o Acerto Garantido de Expansão de Domínio inimiga (Durabilidade BAR + 1).",
  },
  {
    id: "dote_cortina",
    name: "Cortina & Barreira Rápida",
    category: "Barreira / Domínio",
    summary: "Cortina [1 PE/9m]: Isola a área impedindo visão externa e impondo condições de entrada.",
  },
  {
    id: "dote_expansao_dominio",
    name: "Expansão de Domínio Letal (Acerto Garantido)",
    category: "Barreira / Domínio",
    summary: "Expansão de Domínio Completa: Aprisiona alvos em barreira com Acerto Garantido da técnica e +20% status em confronto.",
  },
  {
    id: "dote_guarda_inabalavel",
    name: "Guarda Inabalável",
    category: "Sobrevivência",
    summary: "Guarda Inabalável: Recebe Pontos de Vida Temporários automaticamente no início de cada rodada.",
  },
  {
    id: "dote_desafiando_morte",
    name: "Desafiando a Morte",
    category: "Sobrevivência",
    summary: "Desafiando a Morte: Ao chegar a 0 PV, continua lutando com metade das ações (TR Fortitude CD 25+ no início do turno).",
  },
  {
    id: "dote_resistencia_parcial",
    name: "Resistência Parcial (2+/cena)",
    category: "Sobrevivência",
    summary: "Resistência Parcial: Eleva o resultado de um Teste de Resistência em 1 passo (Falha → Sucesso → Crítico).",
  },
];
