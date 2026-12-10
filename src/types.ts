export type ExpiryStatus = 'urgent' | 'warning' | 'fresh';

export type FoodCategory =
  | 'carnes'
  | 'lacteos'
  | 'frutas'
  | 'verduras'
  | 'pescado'
  | 'huevos'
  | 'despensa'
  | 'panaderia'
  | 'bebidas'
  | 'otros';

export type SupermarketId =
  | 'mercadona'
  | 'carrefour'
  | 'lidl'
  | 'dia'
  | 'alcampo'
  | 'elcorteingles'
  | 'consum'
  | 'eroski';

export type NutriScoreGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface SupermarketInfo {
  id: SupermarketId;
  name: string;
  shortName: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  badgeTextColor: string;
  logoLetter: string;
  flagEmoji?: string;
  established?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  expiryDate: string; // ISO format: YYYY-MM-DD
  daysLeft: number;
  status: ExpiryStatus;
  image: string;
  barcode?: string;
  price?: number;
  notes?: string;
  source?: SupermarketId | 'manual' | 'scanner';
  supermarket?: SupermarketId;
  nutriScore?: NutriScoreGrade;
  origin?: string;
}

export interface SupermarketProduct {
  id: string;
  name: string;
  packaging: string;
  unitPrice: number;
  referencePrice: string;
  image: string;
  category: FoodCategory;
  brand: string;
  barcode: string;
  supermarket: SupermarketId;
  supermarketName: string;
  nutriScore?: NutriScoreGrade;
  origin?: string;
  isOffer?: boolean;
  offerPrice?: number;
  eco?: boolean;
}

// Backward compatibility alias
export type MercadonaProduct = SupermarketProduct;

export interface RecipeIngredient {
  name: string;
  amount: string;
  inFridge: boolean;
  expiringSoon?: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  prepTime: string;
  calories: string;
  difficulty: 'Fácil' | 'Media' | 'Avanzada';
  servings: number;
  usesExpiringIngredients: boolean;
  expiringMatches: string[];
  ingredients: RecipeIngredient[];
  instructions: string[];
  diet: string;
  isAiGenerated?: boolean;
  wasteScore?: number; // 0-100% saved
}

export interface UserStats {
  savedKg: number;
  savedMoney: number;
  savedCO2: number;
  streakDays: number;
  totalSavedItems: number;
  preferredSupermarket: SupermarketId;
}

export interface UserSettings {
  expiryAlerts: boolean;
  smartSuggestions: boolean;
  ecoMode: boolean;
}

export type ToastType = 'success' | 'info' | 'warning';

export interface ToastData {
  id: number;
  title: string;
  subtitle?: string;
  type: ToastType;
}

export type TabId = 'fridge' | 'supermarkets' | 'recipes' | 'profile';

