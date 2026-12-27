# Como Criar um Novo Sistema de RPG no D20

O **D20 — Mesa Digital de RPG** possui uma arquitetura **multi-sistema plugável**. O núcleo (`src/core/`, `src/lib/`, `src/app/` e `src/components/`) é 100% agnóstico a regras e conversa com cada RPG através do contrato `SystemPlugin` em `src/core/systems-registry/`.

Você pode adicionar **D&D 5e**, **Ordem Paranormal**, **3DeT Victory**, **Tormenta20** ou um sistema próprio sem alterar APIs, mapa tático, telão ou portal mobile.

---

## 1. Copie o Template

Duplique a pasta `src/systems/_template/` para o identificador (slug) do seu sistema:

```text
src/systems/_template/  →  src/systems/meu-sistema/
```

Estrutura mínima esperada:

```text
src/systems/meu-sistema/
├── types.ts                        # Schema Zod, tipo da ficha, defaults e parser
├── plugin.server.ts                # SystemServerPlugin (meta + adapters puros, sem React)
├── plugin.ts                       # SystemPlugin (+ componentes React)
└── components/
    ├── MeuSistemaSheetView.tsx     # Ficha no PC (/mestre/[id]/fichas/[charId])
    └── MeuSistemaMobileSheetView.tsx # Aba Ficha no celular (/jogador/...)
```

> **Separação Server vs. Client:**
> - `plugin.server.ts` **nunca** deve importar React ou componentes `"use client"`. Ele é usado pelas rotas de API, `combatSync.ts` e Server Components.
> - `plugin.ts` importa `plugin.server.ts` e adiciona os componentes visuais.

---

## 2. Configure os Metadados (`meta`)

No `plugin.server.ts`:

```ts
meta: {
  id: "meu-sistema",                 // Mesmo valor salvo em Campaign.systemId
  name: "Meu Sistema de RPG",
  shortName: "MSR v1.0",
  version: "1.0",
  description: "Descrição curta do sistema.",
  primaryResource: {
    key: "mana",                     // ex: "energy" | "sanity" | "mana"
    label: "Pontos de Mana (PM)",
    shortLabel: "PM",
    color: "sky",                    // rose | sky | violet | amber | emerald | zinc
  },
  extraResources: [                  // opcional (ex: Sanidade, Esforço, Alma)
    { key: "sanity", label: "Sanidade (SAN)", shortLabel: "SAN", color: "violet" },
  ],
  diceMode: "d20_modifier",          // "d20_modifier" | "dice_pool" | "custom"
  conditions: [                      // strings simples OU { name, color } p/ anéis do mapa!
    { name: "Caído", color: "#b45309" },
    { name: "Atordoado", color: "#84cc16" },
    { name: "Amedrontado", color: "#dc2626" },
  ],
  defaultGrades: ["Nível 1", "Veterano", "Lendário"],
  accentClass: "rose",
}
```

- **`conditions`:** aceita tanto strings simples (`["Caído", "Cego"]`) quanto objetos `{ name, color }` para colorir os anéis de condição do token no mapa.
- **`diceMode`:** use `"d20_modifier"` para sistemas `1d20 + bônus` (D&D, T20, F&M) ou `"dice_pool"` / `"custom"` para sistemas de parada de dados futuros (Ordem, 3DeT).

---

## 3. Adapters Obrigatórios vs. Opcionais (`adapters`)

| Adapter | Obrigatório? | Função |
| :--- | :---: | :--- |
| `createDefaultCharacter(name, type, opts)` | ✅ Sim | Cria a ficha inicial JSON ao adicionar personagem rápido |
| `parseCharacter(raw)` | ✅ Sim | Faz parse + validação Zod + migração retroativa (nunca deve quebrar fichas antigas) |
| `extractCombatStats(data)` | ✅ Sim | Retorna `{ maxHp, currentHp, tempHp, maxEnergy?, currentEnergy?, defense, initiativeBonus }` |
| `applyCombatDelta(data, delta)` | ✅ Sim | Aplica dano/cura/PV temp/energia na ficha; retorna `true` se alterou algo |
| `getHealthStatus(currentHp, maxHp)` | ✅ Sim | Retorna `"Saudável" | "Ferido" | "Crítico" | "Gravemente Ferido" | "Derrotado"` |
| `extractCardSummary(data)` | 🟡 Recomendado | Popula `CampaignCharacterCard` e `MobileCharacterSelector` (subtítulo, recursos e atributos) |
| `getCharacterSubtitle(data)` | Opcional | Texto curto abaixo do nome do personagem |
| `getCompendiumEntries()` | Opcional | Lista de entradas do Compêndio Rápido e aba Guia do celular |
| `applyInvocationDelta(data, delta)` | Opcional | Apenas para sistemas com invocações/pets/shikigamis no combate |
| `getInvocationSnapshot(data, id)` | Opcional | Snapshot da invocação para desfazer (`↶`) e sincronizar combate |

---

## 4. Componentes Plugáveis (`components`)

No `plugin.ts`:

| Componente | Obrigatório? | Onde é usado |
| :--- | :---: | :--- |
| `SheetView` | ✅ Sim | Ficha completa no PC (`/mestre/[campaignId]/fichas/[id]`) |
| `MobileSheetView` | ✅ Sim | Aba **Ficha** no celular (`/jogador/[campaignId]/[characterId]`) |
| `PrintableSheet` | Opcional | Layout A4 branco para impressão/PDF |
| `CharacterWizard` | Opcional | Criador passo a passo (se omitido, o botão "Criador Guiado" é ocultado automaticamente) |
| `BestiaryDrawer` | Opcional | Gaveta de ameaças do Mestre (se omitida, o botão "Bestiário" é ocultado automaticamente) |
| `ThreatCombatDrawer` | Opcional | Painel rápido customizado de ameaça no combate |
| `QuickCharacterForm` | Opcional | Formulário rápido customizado de criação |

---

## 5. Registre o Sistema em Apenas 2 Linhas

1. **`src/core/systems-registry/server.ts`** (servidor, API Routes e Server Components):
```ts
import { meuSistemaServerPlugin } from "@/systems/meu-sistema/plugin.server";

export const SYSTEM_SERVER_REGISTRY: Record<string, SystemServerPlugin> = {
  [feiticeirosServerPlugin.meta.id]: feiticeirosServerPlugin,
  [meuSistemaServerPlugin.meta.id]: meuSistemaServerPlugin, // ← linha 1
};
```

2. **`src/core/systems-registry/index.ts`** (cliente e componentes React):
```ts
import { meuSistemaPlugin } from "@/systems/meu-sistema/plugin";

export const SYSTEM_REGISTRY: Record<string, SystemPlugin> = {
  [feiticeirosPlugin.meta.id]: feiticeirosPlugin,
  [meuSistemaPlugin.meta.id]: meuSistemaPlugin, // ← linha 2
};
```

Pronto! O novo sistema já aparece automaticamente no modal **Nova Campanha**, no **Portal Mobile**, no **Tracker de Combate**, no **Mapa Tático** e nas **APIs**.

---

## 6. Checklist Rápido de Validação

- [ ] `npx tsc --noEmit` passa com 0 erros.
- [ ] `npm run build` passa com 0 erros.
- [ ] Criar uma nova campanha escolhendo o novo sistema em **+ Nova Campanha**.
- [ ] Criar um personagem e abrir a ficha no **PC** (`/mestre/.../fichas/...`).
- [ ] Adicionar o personagem ao **Combate** e testar dano/cura automática e **↶ Desfazer**.
- [ ] Abrir o **Portal Mobile** (`/jogador/...`) e conferir cabeçalho, recursos e aba **Ficha**.
- [ ] Projetar um mapa no **Telão** (`/telao/...`) e testar anéis de condição do token.
- [ ] Confirmar que campanhas existentes de **Feiticeiros e Maldições v2.5** continuam intactas.
