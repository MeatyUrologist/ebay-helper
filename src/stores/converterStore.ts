import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Card, ListingConfig, ConversionProgress, EbayConfig } from '@/types';

interface ConverterState {
  // Cards parsed from inventory file
  cards: Card[];
  setCards: (cards: Card[]) => void;
  updateCard: (id: string, updates: Partial<Card>) => void;
  clearCards: () => void;

  // Listing configuration
  config: ListingConfig;
  setConfig: (config: Partial<ListingConfig>) => void;
  resetConfig: () => void;

  // Conversion progress
  progress: ConversionProgress;
  setProgress: (progress: Partial<ConversionProgress>) => void;
  resetProgress: () => void;

  // Success animation
  showSuccess: boolean;
  setShowSuccess: (show: boolean) => void;

  // File info
  fileName: string | null;
  setFileName: (name: string | null) => void;

  // eBay config
  ebayConfig: EbayConfig;
  setEbayConfig: (config: Partial<EbayConfig>) => void;
  clearEbayTokens: () => void;
}

const defaultConfig: ListingConfig = {
  title: '',
  titleTemplate: '{productName} - {variance} ( {cardNumber} )',
  description: '',
  gameType: '',
  location: '',
  mainImageUrl: null,
  mainImageFile: null,
  imgbbApiKey: '',
};

const defaultProgress: ConversionProgress = {
  status: 'idle',
  currentStep: 0,
  totalSteps: 0,
  message: '',
};

const defaultEbayConfig: EbayConfig = {
  clientId: '',
  clientSecret: '',
  environment: 'sandbox',
  accessToken: null,
  refreshToken: null,
  tokenExpiry: null,
};

export const useConverterStore = create<ConverterState>()(
  persist(
    (set) => ({
      // Cards
      cards: [],
      setCards: (cards) => set({ cards }),
      updateCard: (id, updates) =>
        set((state) => ({
          cards: state.cards.map((card) =>
            card.id === id ? { ...card, ...updates } : card
          ),
        })),
      clearCards: () => set({ cards: [], fileName: null }),

      // Config
      config: defaultConfig,
      setConfig: (config) =>
        set((state) => ({
          config: { ...state.config, ...config },
        })),
      resetConfig: () => set({ config: defaultConfig }),

      // Progress
      progress: defaultProgress,
      setProgress: (progress) =>
        set((state) => ({
          progress: { ...state.progress, ...progress },
        })),
      resetProgress: () => set({ progress: defaultProgress }),

      // Success
      showSuccess: false,
      setShowSuccess: (showSuccess) => set({ showSuccess }),

      // File
      fileName: null,
      setFileName: (fileName) => set({ fileName }),

      // eBay
      ebayConfig: defaultEbayConfig,
      setEbayConfig: (ebayConfig) =>
        set((state) => ({
          ebayConfig: { ...state.ebayConfig, ...ebayConfig },
        })),
      clearEbayTokens: () =>
        set((state) => ({
          ebayConfig: {
            ...state.ebayConfig,
            accessToken: null,
            refreshToken: null,
            tokenExpiry: null,
          },
        })),
    }),
    {
      name: 'ebay-converter-storage',
      partialize: (state) => ({
        config: {
          imgbbApiKey: state.config.imgbbApiKey,
          location: state.config.location,
        },
        ebayConfig: {
          clientId: state.ebayConfig.clientId,
          clientSecret: state.ebayConfig.clientSecret,
          environment: state.ebayConfig.environment,
          refreshToken: state.ebayConfig.refreshToken,
        },
      }),
    }
  )
);
