import type { InventoryItem } from '../types';

const STOP_WORDS = new Set([
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'un',
  'una',
  'unos',
  'unas',
  'y',
  'o',
  'con',
  'sin',
  'para',
  'por',
  'al',
  'a',
  'en',
  'su',
  'sus',
  'que',
]);

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function significantTokens(value: string): string[] {
  return normalizeText(value)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function tokenVariants(token: string): Set<string> {
  const variants = new Set([token]);
  if (token.endsWith('s') && token.length > 3) variants.add(token.slice(0, -1));
  if (token.endsWith('es') && token.length > 4) variants.add(token.slice(0, -2));
  return variants;
}

function tokensMatch(a: string, b: string): boolean {
  const variantsA = tokenVariants(a);
  for (const variant of tokenVariants(b)) {
    if (variantsA.has(variant)) return true;
  }
  return false;
}

/**
 * Loose two-way ingredient match that tolerates plurals and extra brand words:
 * "Aguacate maduro" finds "Aguacates hass maduros Carrefour Bio".
 */
export function matchesIngredientName(itemName: string, ingredientName: string): boolean {
  const haystack = normalizeText(itemName);
  const needle = normalizeText(ingredientName);
  if (!haystack || !needle) return false;
  if (haystack.includes(needle) || needle.includes(haystack)) return true;

  const itemTokens = significantTokens(haystack);
  const queryTokens = significantTokens(needle);
  if (itemTokens.length === 0 || queryTokens.length === 0) return false;

  const shared = queryTokens.filter((queryToken) =>
    itemTokens.some((itemToken) => tokensMatch(queryToken, itemToken)),
  ).length;

  if (shared >= Math.min(2, queryTokens.length)) return true;

  // The main noun is often enough when the recipe adds a cut or preparation word:
  // "Queso curado" ↔ "Queso Idiazabal", "Tomate cherry" ↔ "Tomate frito".
  return tokensMatch(itemTokens[0], queryTokens[0]);
}

export function findIngredient(
  items: InventoryItem[],
  ingredientName: string,
): InventoryItem | undefined {
  return items.find((item) => matchesIngredientName(item.name, ingredientName));
}

export function formatPrice(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} €`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}
