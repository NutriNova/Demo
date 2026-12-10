import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  FoodCategory,
  InventoryItem,
  NutriScoreGrade,
  SupermarketId,
  ToastData,
  ToastType,
  UserSettings,
  UserStats,
} from '../types';
import {
  calculateDaysLeft,
  createDateWithOffset,
  createInitialInventory,
  getExpiryStatus,
} from '../data/defaultInventory';
import { getSupermarket } from '../services/supermarkets';
import { findIngredient } from '../utils/inventory';

const STORAGE_KEY = 'nutrinova.pwa.state.v1';

export interface AddItemInput {
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  daysUntilExpiry: number;
  image?: string;
  price?: number;
  barcode?: string;
  source?: SupermarketId | 'manual' | 'scanner';
  supermarket?: SupermarketId;
  nutriScore?: NutriScoreGrade;
  origin?: string;
}

interface InventoryContextValue {
  items: InventoryItem[];
  stats: UserStats;
  settings: UserSettings;
  addItem: (input: AddItemInput) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  consumeItem: (id: string) => void;
  cookWithIngredients: (matches: string[]) => number;
  simulateReceipt: () => void;
  resetDemoData: () => void;
  setPreferredSupermarket: (id: SupermarketId) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  toast: ToastData | null;
  showToast: (title: string, subtitle?: string, type?: ToastType) => void;
  clearToast: () => void;
  expiringCount: number;
  warningCount: number;
  freshCount: number;
}

interface StoreState {
  items: InventoryItem[];
  stats: UserStats;
  settings: UserSettings;
}

const defaultStats: UserStats = {
  savedKg: 4.8,
  savedMoney: 42.75,
  savedCO2: 11.2,
  streakDays: 14,
  totalSavedItems: 22,
  preferredSupermarket: 'mercadona',
};

const defaultSettings: UserSettings = {
  expiryAlerts: true,
  smartSuggestions: true,
  ecoMode: true,
};

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function refreshItem(item: InventoryItem): InventoryItem {
  const calculated = calculateDaysLeft(item.expiryDate);
  const daysLeft = Number.isFinite(calculated) ? calculated : (item.daysLeft ?? 7);
  return {
    ...item,
    category: item.category ?? 'otros',
    quantity: item.quantity ?? 1,
    unit: item.unit ?? 'uds',
    image: item.image || 'images/salad.jpg',
    daysLeft,
    status: getExpiryStatus(daysLeft),
  };
}

function loadStoredState(): StoreState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    if (!parsed || !Array.isArray(parsed.items)) return null;

    const items = parsed.items
      .filter((item): item is InventoryItem => Boolean(item && item.id && item.name && item.expiryDate))
      .map(refreshItem);

    return {
      items,
      stats: { ...defaultStats, ...parsed.stats },
      settings: { ...defaultSettings, ...parsed.settings },
    };
  } catch {
    return null;
  }
}

const initialState: StoreState =
  loadStoredState() ?? {
    items: createInitialInventory(),
    stats: defaultStats,
    settings: defaultSettings,
  };

function buildItem(input: AddItemInput): InventoryItem {
  const daysLeft = Math.max(1, Math.round(input.daysUntilExpiry));
  const supermarket =
    input.supermarket ??
    (input.source && input.source !== 'manual' && input.source !== 'scanner'
      ? input.source
      : undefined);

  return {
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    category: input.category,
    quantity: Math.max(1, Math.round(input.quantity)),
    unit: input.unit,
    expiryDate: createDateWithOffset(daysLeft),
    daysLeft,
    status: getExpiryStatus(daysLeft),
    image: input.image || 'images/salad.jpg',
    barcode: input.barcode,
    price: input.price,
    source: input.source || 'manual',
    supermarket,
    nutriScore: input.nutriScore || 'A',
    origin: input.origin,
  };
}

function applyConsumption(items: InventoryItem[], ids: Set<string>): InventoryItem[] {
  return items.flatMap((item) => {
    if (!ids.has(item.id)) return [item];
    if (item.quantity > 1) return [{ ...item, quantity: item.quantity - 1 }];
    return [];
  });
}

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreState>(initialState);
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Storage may be full or disabled; the app still works in memory.
    }
  }, [store]);

  // Recompute days left when the tab becomes active again after days away.
  useEffect(() => {
    const refreshExpiry = () => {
      if (document.hidden) return;
      setStore((prev) => ({
        ...prev,
        items: prev.items.map(refreshItem),
      }));
    };

    document.addEventListener('visibilitychange', refreshExpiry);
    window.addEventListener('focus', refreshExpiry);
    return () => {
      document.removeEventListener('visibilitychange', refreshExpiry);
      window.removeEventListener('focus', refreshExpiry);
    };
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const clearToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const showToast = useCallback(
    (title: string, subtitle?: string, type: ToastType = 'success') => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      const id = Date.now();
      setToast({ id, title, subtitle, type });
      toastTimer.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3800);
    },
    [],
  );

  const addItem = useCallback(
    (input: AddItemInput) => {
      const item = buildItem(input);
      setStore((prev) => ({ ...prev, items: [item, ...prev.items] }));

      const sourceLabel =
        input.source === 'scanner'
          ? 'mediante escáner'
          : input.source === 'manual' || !input.source
            ? 'manualmente'
            : `desde ${getSupermarket(input.source)?.name ?? input.source}`;

      showToast(
        '¡Añadido a Mi Nevera!',
        `${item.name} · ${item.daysLeft} ${item.daysLeft === 1 ? 'día' : 'días'} de caducidad, ${sourceLabel}.`,
      );
    },
    [showToast],
  );

  const removeItem = useCallback(
    (id: string) => {
      const item = store.items.find((entry) => entry.id === id);
      setStore((prev) => ({
        ...prev,
        items: prev.items.filter((entry) => entry.id !== id),
      }));
      if (item) {
        showToast('Producto eliminado', `${item.name} se ha quitado de la nevera.`, 'info');
      }
    },
    [showToast, store.items],
  );

  const updateQuantity = useCallback((id: string, delta: number) => {
    setStore((prev) => ({
      ...prev,
      items: prev.items.flatMap((item) => {
        if (item.id !== id) return [item];
        const quantity = item.quantity + delta;
        return quantity > 0 ? [{ ...item, quantity }] : [];
      }),
    }));
  }, []);

  const consumeItem = useCallback(
    (id: string) => {
      const item = store.items.find((entry) => entry.id === id);
      if (!item) return;

      const saved = item.price && item.price > 0 ? item.price : 2.5;
      setStore((prev) => ({
        items: applyConsumption(prev.items, new Set([id])),
        stats: {
          ...prev.stats,
          savedKg: round(prev.stats.savedKg + 0.35, 1),
          savedMoney: round(prev.stats.savedMoney + saved, 2),
          savedCO2: round(prev.stats.savedCO2 + 0.8, 1),
          streakDays: prev.stats.streakDays + 1,
          totalSavedItems: prev.stats.totalSavedItems + 1,
        },
        settings: prev.settings,
      }));

      showToast(
        '🎉 ¡Alimento aprovechado!',
        `Has salvado ${item.name} del desperdicio (+${saved.toFixed(2).replace('.', ',')} €).`,
      );
    },
    [showToast, store.items],
  );

  const cookWithIngredients = useCallback(
    (matches: string[]) => {
      const used = new Set<string>();
      const names: string[] = [];

      for (const match of matches) {
        const available = store.items.filter((entry) => !used.has(entry.id));
        const item = findIngredient(available, match);
        if (item) {
          used.add(item.id);
          names.push(item.name);
        }
      }

      if (used.size === 0) {
        showToast('¡Buen provecho!', 'Receta preparada. No había ingredientes exactos en la nevera.', 'info');
        return 0;
      }

      setStore((prev) => ({
        items: applyConsumption(prev.items, used),
        stats: {
          ...prev.stats,
          savedKg: round(prev.stats.savedKg + used.size * 0.35, 1),
          savedMoney: round(prev.stats.savedMoney + used.size * 2.5, 2),
          savedCO2: round(prev.stats.savedCO2 + used.size * 0.8, 1),
          streakDays: prev.stats.streakDays + 1,
          totalSavedItems: prev.stats.totalSavedItems + used.size,
        },
        settings: prev.settings,
      }));

      showToast(
        '👨‍🍳 ¡Receta cocinada!',
        `Has aprovechado ${names.length} ${names.length === 1 ? 'ingrediente' : 'ingredientes'}: ${names.join(', ')}.`,
      );
      return used.size;
    },
    [showToast, store.items],
  );

  const simulateReceipt = useCallback(() => {
    const receipt: AddItemInput[] = [
      {
        name: 'Leche entera fresca Alcampo',
        category: 'lacteos',
        quantity: 1,
        unit: 'botella 1 L',
        daysUntilExpiry: 7,
        image: 'images/milk.jpg',
        price: 0.93,
        supermarket: 'alcampo',
        nutriScore: 'B',
        source: 'alcampo',
      },
      {
        name: 'Huevos camperos Consum Eco Clase L',
        category: 'huevos',
        quantity: 1,
        unit: 'estuche 10 uds',
        daysUntilExpiry: 18,
        image: 'images/eggs.jpg',
        price: 2.59,
        supermarket: 'consum',
        nutriScore: 'A',
        source: 'consum',
      },
      {
        name: 'Yogur natural cremoso Milbona',
        category: 'lacteos',
        quantity: 1,
        unit: 'pack 4 uds',
        daysUntilExpiry: 5,
        image: 'images/yogurt.jpg',
        price: 1.19,
        supermarket: 'lidl',
        nutriScore: 'A',
        source: 'lidl',
      },
      {
        name: 'Tomate frito casero con AOVE',
        category: 'despensa',
        quantity: 1,
        unit: 'tarro 350 g',
        daysUntilExpiry: 60,
        image: 'images/tomato.jpg',
        price: 1.15,
        supermarket: 'mercadona',
        nutriScore: 'C',
        source: 'mercadona',
      },
    ];

    const newItems = receipt.map(buildItem);
    setStore((prev) => ({ ...prev, items: [...newItems, ...prev.items] }));
    showToast(
      '🧾 Ticket escaneado',
      '4 productos detectados y añadidos con fechas de caducidad estimadas.',
    );
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    setStore((prev) => ({
      items: createInitialInventory(),
      stats: defaultStats,
      settings: prev.settings,
    }));
    showToast('Demo reiniciada', 'Inventario y métricas de muestra restablecidos.', 'info');
  }, [showToast]);

  const setPreferredSupermarket = useCallback(
    (id: SupermarketId) => {
      setStore((prev) => ({
        ...prev,
        stats: { ...prev.stats, preferredSupermarket: id },
      }));
      showToast(
        'Supermercado actualizado',
        `Tu tienda de referencia es ${getSupermarket(id)?.name ?? id}.`,
      );
    },
    [showToast],
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const expiringCount = useMemo(
    () => store.items.filter((item) => item.status === 'urgent').length,
    [store.items],
  );
  const warningCount = useMemo(
    () => store.items.filter((item) => item.status === 'warning').length,
    [store.items],
  );
  const freshCount = useMemo(
    () => store.items.filter((item) => item.status === 'fresh').length,
    [store.items],
  );

  const value: InventoryContextValue = {
    items: store.items,
    stats: store.stats,
    settings: store.settings,
    addItem,
    removeItem,
    updateQuantity,
    consumeItem,
    cookWithIngredients,
    simulateReceipt,
    resetDemoData,
    setPreferredSupermarket,
    updateSettings,
    toast,
    showToast,
    clearToast,
    expiringCount,
    warningCount,
    freshCount,
  };

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory(): InventoryContextValue {
  const context = useContext(InventoryContext);
  if (!context) throw new Error('useInventory must be used within InventoryProvider');
  return context;
}
