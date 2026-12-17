import type { FMCharacterData } from "../schemas";

export interface TrainingStageDef {
  stage: 1 | 2 | 3 | 4;
  focusCost: 1 | 2;
  requirementText: string;
  effectText: string;
  checkRequirement?: (data: FMCharacterData) => { ok: boolean; reason?: string };
}

export interface TrainingLineDef {
  id: string;
  name: string;
  summary: string;
  repeatable?: boolean;
  subChoiceType?: "weapon" | "skill" | "aptitude" | "physicalAttrs";
  restrictedOnly?: boolean;
  blockedForRestricted?: boolean;
  stages: [TrainingStageDef, TrainingStageDef, TrainingStageDef, TrainingStageDef];
  completeBenefit: string;
}

const isRest = (d: FMCharacterData) => d.origin === "Restringido" || d.specialization === "Restringido";

export const TRAINING_LINES_DATA: TrainingLineDef[] = [
  {
    id: "agilidade",
    name: "Treino de Agilidade",
    summary: "Amplia velocidade, deslocamento, iniciativa e esquiva.",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Seu Deslocamento aumenta em +1,5m." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Você recebe +2 em rolagens de Acrobacia." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Destreza 14",
        effectText: "Você recebe +2 em rolagens de Iniciativa.",
        checkRequirement: (d) => ((d.attributes?.DEX ?? 10) >= 14 ? { ok: true } : { ok: false, reason: "Requer DES 14+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Destreza 16",
        effectText: "Você recebe +2 em testes de Reflexos.",
        checkRequirement: (d) => ((d.attributes?.DEX ?? 10) >= 16 ? { ok: true } : { ok: false, reason: "Requer DES 16+" }),
      },
    ],
    completeBenefit: "Margem de sucesso crítico em TR de Reflexos reduz em 2. Seu Deslocamento aumenta em +4,5m.",
  },
  {
    id: "barreiras",
    name: "Treino de Barreiras",
    summary: "Desenvolve resistência e excelência em Técnicas de Barreira.",
    blockedForRestricted: true,
    stages: [
      {
        stage: 1,
        focusCost: 1,
        requirementText: "Técnicas de Barreira",
        effectText: "Os PV das paredes da sua Técnica de Barreira aumentam em +10.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.barrier ?? 0) >= 1 ? { ok: true } : { ok: false, reason: "Requer Aptidão Barreiras 1+" }),
      },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Seu Nível de Aptidão em Barreiras aumenta em +1." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Aptidão Barreiras 2",
        effectText: "Os PV das paredes da sua Técnica de Barreira aumentam em +10.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.barrier ?? 0) >= 2 ? { ok: true } : { ok: false, reason: "Requer Barreiras 2+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Aptidão Barreiras 3",
        effectText: "O máximo de paredes que pode criar aumenta em +2.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.barrier ?? 0) >= 3 ? { ok: true } : { ok: false, reason: "Requer Barreiras 3+" }),
      },
    ],
    completeBenefit: "Toda parede criada com Técnicas de Barreira recebe RD igual ao seu Nível de Aptidão em Barreiras.",
  },
  {
    id: "compreensao",
    name: "Treino de Compreensão",
    summary: "Aprofunda a essência da energia amaldiçoada e feitiçaria.",
    blockedForRestricted: true,
    subChoiceType: "aptitude",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Seu máximo de Energia Amaldiçoada (PE) aumenta em +2." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Você recebe +1 em rolagens de Feitiçaria e Ocultismo." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Aptidão em Aura 2",
        effectText: "Seu máximo de Energia Amaldiçoada (PE) aumenta em +3.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.aura ?? 0) >= 2 ? { ok: true } : { ok: false, reason: "Requer Aura 2+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Aptidão em Aura 3",
        effectText: "Você recebe +2 em rolagens de Feitiçaria e Ocultismo.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.aura ?? 0) >= 3 ? { ok: true } : { ok: false, reason: "Requer Aura 3+" }),
      },
    ],
    completeBenefit: "Você aumenta 1 Nível de Aptidão à sua escolha em +1.",
  },
  {
    id: "controle_energia",
    name: "Treino de Controle de Energia",
    summary: "Melhora a administração e geração de energia em combate.",
    blockedForRestricted: true,
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Seu máximo de Energia Amaldiçoada (PE) aumenta em +2." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Ao iniciar combate, recebe +4 PE temporários." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Controle e Leitura 2",
        effectText: "Seu máximo de Energia Amaldiçoada (PE) aumenta em +3.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.control ?? 0) >= 2 ? { ok: true } : { ok: false, reason: "Requer Controle 2+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Controle e Leitura 3",
        effectText: "Seu Nível de Aptidão em Controle e Leitura aumenta em +1.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.control ?? 0) >= 3 ? { ok: true } : { ok: false, reason: "Requer Controle 3+" }),
      },
    ],
    completeBenefit: "Em combate, no começo de toda rodada, ganha PE temporário igual a metade do seu BT.",
  },
  {
    id: "dominios",
    name: "Treino de Domínios",
    summary: "Refina manifestações, confrontos e modificações de Domínio.",
    blockedForRestricted: true,
    stages: [
      {
        stage: 1,
        focusCost: 1,
        requirementText: "Expansão Incompleta",
        effectText: "Você recebe +1 em rolagens para confrontos e contestações de expansões.",
        checkRequirement: (d) =>
          (d.cursedProfile?.aptitudes?.domain ?? 0) >= 1 ||
          Boolean(d.cursedProfile?.domainExpansion?.name?.trim())
            ? { ok: true }
            : { ok: false, reason: "Requer Expansão Incompleta, Completa ou Sem Barreiras" },
      },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "A área da sua Expansão de Domínio aumenta em +3m." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Expansão Completa",
        effectText: "Você recebe +1 em rolagens para confrontos e contestações de expansões.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.domain ?? 0) >= 3 ? { ok: true } : { ok: false, reason: "Requer Domínio 3+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Aptidão em Domínio 5",
        effectText: "Você pode colocar 1 efeito adicional em sua Expansão de Domínio.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.domain ?? 0) >= 5 ? { ok: true } : { ok: false, reason: "Requer Domínio 5" }),
      },
    ],
    completeBenefit: "Recebe a aptidão Modificação Completa (Inversão de Resistência e Mudança de Tamanho).",
  },
  {
    id: "energia_reversa",
    name: "Treino de Energia Reversa",
    summary: "Aprimora o uso de energia positiva para cura e regeneração.",
    blockedForRestricted: true,
    stages: [
      {
        stage: 1,
        focusCost: 1,
        requirementText: "Energia Reversa",
        effectText: "A quantidade de PER que pode gastar em Aptidões aumenta em +1.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.rct ?? 0) >= 1 ? { ok: true } : { ok: false, reason: "Requer Energia Reversa 1+" }),
      },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Seu Nível de Aptidão em Energia Reversa aumenta em +1." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Aptidão Energia Reversa 4",
        effectText: "Custo para regenerar membro/ferida com Regeneração Aprimorada reduz em 2.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.rct ?? 0) >= 4 ? { ok: true } : { ok: false, reason: "Requer Aptidão Energia Reversa 4+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Aptidão Energia Reversa 5",
        effectText: "Pode usar Fluxo Constante para regenerar membros.",
        checkRequirement: (d) => ((d.cursedProfile?.aptitudes?.rct ?? 0) >= 5 ? { ok: true } : { ok: false, reason: "Requer Aptidão Energia Reversa 5" }),
      },
    ],
    completeBenefit: "Usa Regeneração Aprimorada para curar exaustão pós-expansão (1 turno a cada 2 pontos de PER).",
  },
  {
    id: "luta",
    name: "Treino de Luta",
    summary: "Domina golpes desarmados, guarda e manobras corporais.",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "O dano de seus ataques desarmados aumenta em 1 nível." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Recebe +2 em Defesa e em Agarrar, Derrubar e Empurrar." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "FOR ou DES 14",
        effectText: "O dano de seus ataques desarmados aumenta em +1 nível.",
        checkRequirement: (d) => Math.max(d.attributes?.FOR ?? 10, d.attributes?.DEX ?? 10) >= 14 ? { ok: true } : { ok: false, reason: "Requer FOR ou DES 14+" },
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "FOR ou DES 16",
        effectText: "O dano de seus ataques desarmados aumenta em +2 níveis.",
        checkRequirement: (d) => Math.max(d.attributes?.FOR ?? 10, d.attributes?.DEX ?? 10) >= 16 ? { ok: true } : { ok: false, reason: "Requer FOR ou DES 16+" },
      },
    ],
    completeBenefit: "Crítico em ataques desarmados (pugilato) e 1x/rodada vantagem em Acrobacia ou Atletismo.",
  },
  {
    id: "manejo_arma",
    name: "Treino de Manejo de Arma",
    summary: "Maestria dedicada em uma arma específica (pode ser repetido).",
    repeatable: true,
    subChoiceType: "weapon",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Torna-se treinado na arma escolhida (ou +2 dano se já for)." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Recebe +1 em jogadas de ataque com a arma escolhida." },
      { stage: 3, focusCost: 1, requirementText: "—", effectText: "Recebe acesso ao efeito crítico da arma escolhida." },
      { stage: 4, focusCost: 2, requirementText: "—", effectText: "Recebe +1 em ataque e +2 em dano com a arma escolhida." },
    ],
    completeBenefit: "A arma escolhida recebe 1 Encantamento de ferramenta amaldiçoada adicional enquanto manejada.",
  },
  {
    id: "pericia",
    name: "Treino de Perícia",
    summary: "Domínio superior em uma perícia específica (pode ser repetido).",
    repeatable: true,
    subChoiceType: "skill",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Torna-se Treinado na perícia (ou +1 se já for)." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "2x/descanso, realiza um teste dessa perícia com vantagem." },
      { stage: 3, focusCost: 1, requirementText: "—", effectText: "Torna-se Mestre na perícia (ou +2 se já for)." },
      { stage: 4, focusCost: 2, requirementText: "—", effectText: "1x/cena, obtém sucesso garantido (testes não opostos)." },
    ],
    completeBenefit: "Se tirar menos de 5 no d20 dessa perícia, pode rolar novamente e manter o maior.",
  },
  {
    id: "potencial_fisico",
    name: "Treino de Potencial Físico",
    summary: "Extrai o auge do vigor físico (Exclusivo para Restringidos).",
    restrictedOnly: true,
    subChoiceType: "physicalAttrs",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "Restringido", effectText: "Seu máximo de Estamina aumenta em +2.", checkRequirement: (d) => isRest(d) ? { ok: true } : { ok: false, reason: "Exclusivo Restringido" } },
      {
        stage: 2,
        focusCost: 1,
        requirementText: "Nível 4+",
        effectText: "Recebe +2 pontos de atributo para distribuir entre FOR, DES ou CON.",
        checkRequirement: (d) => (d.level >= 4 ? { ok: true } : { ok: false, reason: "Requer Nível 4+" }),
      },
      { stage: 3, focusCost: 1, requirementText: "—", effectText: "Seu máximo de Estamina aumenta em +4." },
      { stage: 4, focusCost: 2, requirementText: "—", effectText: "Você recebe uma Dádiva do Céu adicional." },
    ],
    completeBenefit: "Em combate, no início de toda rodada, recebe Estamina temporária igual a metade do seu BT.",
  },
  {
    id: "resistencia",
    name: "Treino de Resistência",
    summary: "Eleva vitalidade, dados de vida e resiliência contra a morte.",
    stages: [
      { stage: 1, focusCost: 1, requirementText: "—", effectText: "Seus Pontos de Vida máximos aumentam em +4." },
      { stage: 2, focusCost: 1, requirementText: "—", effectText: "Sua quantidade de Dados de Vida disponíveis aumenta em +2." },
      {
        stage: 3,
        focusCost: 1,
        requirementText: "Constituição 14",
        effectText: "Recebe +2 em testes de resistência de Fortitude.",
        checkRequirement: (d) => ((d.attributes?.CON ?? 10) >= 14 ? { ok: true } : { ok: false, reason: "Requer CON 14+" }),
      },
      {
        stage: 4,
        focusCost: 2,
        requirementText: "Constituição 16",
        effectText: "Seus Pontos de Vida máximos aumentam em +6.",
        checkRequirement: (d) => ((d.attributes?.CON ?? 10) >= 16 ? { ok: true } : { ok: false, reason: "Requer CON 16+" }),
      },
    ],
    completeBenefit: "Margem de crítico em Fortitude -2. Ignora 1ª falha contra a morte/cena. PV máximos +10.",
  },
];

export function getBaseTrainingId(instanceKey: string): string {
  return instanceKey.split("__")[0];
}
