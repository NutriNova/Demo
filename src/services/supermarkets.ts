import type { FoodCategory, SupermarketId, SupermarketProduct } from '../types';
import { ALL_SUPERMARKET_PRODUCTS, SPANISH_SUPERMARKETS } from '../data/supermarkets';
import { normalizeText } from '../utils/inventory';

export interface SupermarketSearchResult {
  products: SupermarketProduct[];
  total: number;
}

export interface BasketOption {
  supermarket: SupermarketId;
  supermarketName: string;
  productName: string;
  price: number;
  referencePrice: string;
}

export interface BasketComparisonItem {
  name: string;
  category: FoodCategory;
  cheapest: BasketOption;
  options: BasketOption[];
}

export function searchSupermarketProducts(
  query: string,
  supermarketFilter: SupermarketId | 'todos',
  categoryFilter: FoodCategory | 'todos',
  onlyOffers = false,
  onlyEco = false,
): SupermarketSearchResult {
  const cleanQuery = normalizeText(query);

  let products = ALL_SUPERMARKET_PRODUCTS.filter((product) => {
    if (supermarketFilter !== 'todos' && product.supermarket !== supermarketFilter) return false;
    if (categoryFilter !== 'todos' && product.category !== categoryFilter) return false;
    if (onlyOffers && !product.isOffer) return false;
    if (onlyEco && !product.eco) return false;
    if (!cleanQuery) return true;
    return (
      normalizeText(product.name).includes(cleanQuery) ||
      normalizeText(product.brand).includes(cleanQuery) ||
      normalizeText(product.supermarketName).includes(cleanQuery) ||
      normalizeText(product.category).includes(cleanQuery) ||
      normalizeText(product.origin ?? '').includes(cleanQuery)
    );
  });

  products = [...products].sort((a, b) => {
    const aPrice = a.offerPrice ?? a.unitPrice;
    const bPrice = b.offerPrice ?? b.unitPrice;
    return aPrice - bPrice;
  });

  return { products, total: products.length };
}

/** Basket comparison for Spanish staples across the demo catalog. */
export function getStaplesComparison(): BasketComparisonItem[] {
  const staples: { name: string; query: string; category: FoodCategory }[] = [
    { name: 'Pechuga de pollo', query: 'pollo', category: 'carnes' },
    { name: 'Leche entera 1 L', query: 'leche', category: 'lacteos' },
    { name: 'Huevos clase L', query: 'huevos', category: 'huevos' },
    { name: 'Salmón fresco', query: 'salmón', category: 'pescado' },
    { name: 'Aceite de oliva 1 L', query: 'aceite', category: 'despensa' },
  ];

  return staples.map((staple) => {
    const matches = ALL_SUPERMARKET_PRODUCTS.filter(
      (product) =>
        product.category === staple.category &&
        product.name.toLowerCase().includes(staple.query),
    );

    const options: BasketOption[] = matches
      .map((product) => ({
        supermarket: product.supermarket,
        supermarketName: product.supermarketName,
        productName: product.name,
        price: product.offerPrice ?? product.unitPrice,
        referencePrice: product.referencePrice,
      }))
      .sort((a, b) => a.price - b.price);

    const fallback: BasketOption = {
      supermarket: 'mercadona',
      supermarketName: 'Mercadona',
      productName: staple.name,
      price: 0,
      referencePrice: 'Sin datos',
    };

    return {
      name: staple.name,
      category: staple.category,
      cheapest: options[0] ?? fallback,
      options,
    };
  });
}

export function getSupermarket(id: SupermarketId) {
  return SPANISH_SUPERMARKETS.find((supermarket) => supermarket.id === id);
}
