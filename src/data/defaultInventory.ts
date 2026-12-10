import type { InventoryItem, ExpiryStatus } from '../types';

export function calculateDaysLeft(expiryDateStr: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiryDateStr);
  if (!match) return Number.NaN;

  const today = new Date();
  // Compare calendar dates in UTC so DST changes and local time zones never
  // shift the result by a day.
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const targetUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(daysLeft: number): ExpiryStatus {
  if (daysLeft <= 2) return 'urgent';
  if (daysLeft <= 5) return 'warning';
  return 'fresh';
}

export function createDateWithOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialInventory(): InventoryItem[] {
  return [
  {
    id: 'inv-1',
    name: 'Pechuga de pollo fileteada Hacendado',
    category: 'carnes',
    quantity: 1,
    unit: 'bandeja (500g)',
    expiryDate: createDateWithOffset(1),
    daysLeft: 1,
    status: 'urgent',
    image: 'images/chicken.jpg',
    barcode: '8480000213012',
    price: 3.85,
    source: 'mercadona',
    supermarket: 'mercadona',
    nutriScore: 'A',
    origin: 'Granjas de España',
    notes: '¡Caduca mañana! Ideal para salteado wok o plancha.',
  },
  {
    id: 'inv-2',
    name: 'Yogur natural cremoso Milbona',
    category: 'lacteos',
    quantity: 4,
    unit: 'uds (pack)',
    expiryDate: createDateWithOffset(2),
    daysLeft: 2,
    status: 'urgent',
    image: 'images/yogurt.jpg',
    barcode: '4056489456789',
    price: 1.19,
    source: 'lidl',
    supermarket: 'lidl',
    nutriScore: 'A',
    origin: 'Lidl España',
    notes: 'Consumir en 48 horas o preparar parfait.',
  },
  {
    id: 'inv-3',
    name: 'Aguacates hass maduros Carrefour Bio',
    category: 'frutas',
    quantity: 2,
    unit: 'piezas',
    expiryDate: createDateWithOffset(3),
    daysLeft: 3,
    status: 'warning',
    image: 'images/avocado.jpg',
    barcode: '3560070778907',
    price: 2.10,
    source: 'carrefour',
    supermarket: 'carrefour',
    nutriScore: 'A',
    origin: 'Málaga (Ecológico)',
    notes: 'Punto perfecto de maduración.',
  },
  {
    id: 'inv-4',
    name: 'Salmón fresco noruego corte limpio',
    category: 'pescado',
    quantity: 2,
    unit: 'filetes',
    expiryDate: createDateWithOffset(4),
    daysLeft: 4,
    status: 'warning',
    image: 'images/salmon.jpg',
    barcode: '8480000412095',
    price: 5.40,
    source: 'mercadona',
    supermarket: 'mercadona',
    nutriScore: 'A',
    origin: 'Pescadería Mercadona',
  },
  {
    id: 'inv-5',
    name: 'Leche entera fresca del día Alcampo',
    category: 'lacteos',
    quantity: 1,
    unit: 'botella 1L',
    expiryDate: createDateWithOffset(5),
    daysLeft: 5,
    status: 'warning',
    image: 'images/milk.jpg',
    barcode: '3245678234561',
    price: 0.93,
    source: 'alcampo',
    supermarket: 'alcampo',
    nutriScore: 'B',
  },
  {
    id: 'inv-6',
    name: 'Huevos camperos Clase L Consum Eco',
    category: 'huevos',
    quantity: 10,
    unit: 'uds',
    expiryDate: createDateWithOffset(12),
    daysLeft: 12,
    status: 'fresh',
    image: 'images/eggs.jpg',
    barcode: '8414567334455',
    price: 2.59,
    source: 'consum',
    supermarket: 'consum',
    nutriScore: 'A',
    origin: 'Granjas valencianas',
  },
  {
    id: 'inv-7',
    name: 'Tomate frito casero con AOVE',
    category: 'despensa',
    quantity: 1,
    unit: 'tarro 350g',
    expiryDate: createDateWithOffset(35),
    daysLeft: 35,
    status: 'fresh',
    image: 'images/tomato.jpg',
    barcode: '8480000701198',
    price: 1.15,
    source: 'mercadona',
    supermarket: 'mercadona',
    nutriScore: 'C',
  },
  {
    id: 'inv-8',
    name: 'Queso Idiazabal D.O.P. artesano Eroski Seleqtia',
    category: 'lacteos',
    quantity: 1,
    unit: 'cuña 250g',
    expiryDate: createDateWithOffset(18),
    daysLeft: 18,
    status: 'fresh',
    image: 'images/cheese.jpg',
    barcode: '8480010445566',
    price: 4.85,
    source: 'eroski',
    supermarket: 'eroski',
    nutriScore: 'D',
    origin: 'D.O.P. Idiazabal',
  },
  {
    id: 'inv-9',
    name: 'Pimientos y cebollas para saltear Dia',
    category: 'verduras',
    quantity: 1,
    unit: 'bolsa fresca 400g',
    expiryDate: createDateWithOffset(3),
    daysLeft: 3,
    status: 'warning',
    image: 'images/peppers.jpg',
    barcode: '8480017111222',
    price: 1.65,
    source: 'dia',
    supermarket: 'dia',
    nutriScore: 'A',
    origin: 'Huerta de España',
  },
  ];
}
