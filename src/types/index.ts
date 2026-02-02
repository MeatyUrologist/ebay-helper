export interface InventoryRow {
  portfolioName: string;
  category: string;
  set: string;
  productName: string;
  cardNumber: string;
  rarity: string;
  variance: string;
  grade: string;
  cardCondition: string;
  averageCostPaid: number;
  quantity: number;
  marketPrice: number;
  priceOverride: number;
  watchlist: boolean;
  dateAdded: string;
  notes: string;
}

export interface Card {
  id: string;
  productName: string;
  set: string;
  cardNumber: string;
  rarity: string;
  variance: string;
  condition: string;
  quantity: number;
  price: number;
  imageUrl: string | null;
  imageFile: File | null;
  uploadStatus: 'pending' | 'uploading' | 'success' | 'error';
  uploadProgress: number;
}

export interface ListingConfig {
  title: string;
  titleTemplate: string;
  description: string;
  gameType: string;
  location: string;
  mainImageUrl: string | null;
  mainImageFile: File | null;
  imgbbApiKey: string;
}

export interface ConversionProgress {
  status: 'idle' | 'uploading' | 'generating' | 'complete' | 'error';
  currentStep: number;
  totalSteps: number;
  message: string;
}

export type GameCategory =
  | 'pokemon'
  | 'magic'
  | 'yugioh'
  | 'other';

export interface TCGGame {
  value: string;
  label: string;
  category: GameCategory;
}

export interface EbayConfig {
  clientId: string;
  clientSecret: string;
  environment: 'sandbox' | 'production';
  accessToken: string | null;
  refreshToken: string | null;
  tokenExpiry: number | null;
}

export interface EbayUploadResult {
  success: boolean;
  listingId?: string;
  error?: string;
}
