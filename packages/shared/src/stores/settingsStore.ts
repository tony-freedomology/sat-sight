import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type Theme = 'dark' | 'light' | 'system';
type Currency = 'sats' | 'usd';

interface SettingsState {
  // Display preferences
  theme: Theme;
  currency: Currency;
  
  // Bitcoin price cache
  btcPriceUsd: number;
  btcPrice24hChange: number;
  btcPriceLastUpdated: string | null;

  // UI state
  sidebarCollapsed: boolean;

  // Actions
  setTheme: (theme: Theme) => void;
  setCurrency: (currency: Currency) => void;
  toggleCurrency: () => void;
  setBtcPrice: (price: number, change24h: number) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      // Default to dark mode and sats view for Bitcoin standard
      theme: 'dark',
      currency: 'sats',
      
      btcPriceUsd: 0,
      btcPrice24hChange: 0,
      btcPriceLastUpdated: null,

      sidebarCollapsed: false,

      setTheme: (theme) => set({ theme }),
      
      setCurrency: (currency) => set({ currency }),
      
      toggleCurrency: () =>
        set((state) => ({
          currency: state.currency === 'sats' ? 'usd' : 'sats',
        })),

      setBtcPrice: (price, change24h) =>
        set({
          btcPriceUsd: price,
          btcPrice24hChange: change24h,
          btcPriceLastUpdated: new Date().toISOString(),
        }),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: 'satsight-settings',
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
    }
  )
);

// Selector hooks for common use cases
export const useCurrency = () => useSettingsStore((s) => s.currency);
export const useTheme = () => useSettingsStore((s) => s.theme);
export const useBtcPrice = () =>
  useSettingsStore((s) => ({
    price: s.btcPriceUsd,
    change24h: s.btcPrice24hChange,
    lastUpdated: s.btcPriceLastUpdated,
  }));


