export interface CompendiumCategory {
  id: string;
  label: string;
}

export interface CompendiumEntry {
  id: string;
  category: string;
  title: string;
  summary: string;
  details: string[];
}

export const DEFAULT_COMPENDIUM_CATEGORIES: CompendiumCategory[] = [
  { id: "iniciantes", label: "Guia Básico (Iniciantes)" },
  { id: "combate", label: "Combate & Ações" },
  { id: "testes", label: "Testes & Resistências" },
  { id: "condicoes", label: "Condições" },
  { id: "dominios", label: "Domínios & Barreiras" },
  { id: "morte", label: "Morte & Descansos" },
];
