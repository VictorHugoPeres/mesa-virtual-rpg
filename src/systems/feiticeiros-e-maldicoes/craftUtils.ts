/**
 * Helpers compartilhados para nomes e gerenciamento de subcategorias de Ofício (v2.5).
 */
export function formatCraftName(category: string): string {
  return `Ofício (${category})`;
}

export function hasCraftInRecord(
  skills: Record<string, unknown>,
  category: string
): boolean {
  return Boolean(skills[formatCraftName(category)] || skills[`Ofício: ${category}`]);
}

export function hasCraftInList(list: string[], category: string): boolean {
  const name = formatCraftName(category);
  return list.includes(name) || list.includes(`Ofício: ${category}`);
}
