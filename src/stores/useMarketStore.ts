import { create } from 'zustand';
import type { Market, TickerUpdate } from '../types';
import { wsService } from '../services/WebSocketService';
import { fetchMarkets } from '../services/apiClient';
import { fetchPolymarketMarkets } from '../services/polymarketApi';

interface MarketState {
  markets: Market[];
  selectedMarket: Market | null;
  isLoading: boolean;
  error: string | null;
  useMockData: boolean;
  // Actions
  setMarkets: (markets: Market[]) => void;
  selectMarket: (market: Market | null) => void;
  updateTicker: (update: TickerUpdate) => void;
  subscribeToMarket: (marketId: string) => () => void;
  loadMarkets: () => Promise<void>;
}

// Mock data for development
const MOCK_MARKETS: Market[] = [
  {
    id: '1',
    question: 'Will BTC exceed $100,000 by end of 2025?',
    yesPrice: 0.67,
    noPrice: 0.33,
    volume: 2450000,
    liquidity: 180000,
    endDate: '2025-12-31T23:59:59Z',
    status: 'active',
    category: 'Crypto',
    outcomePrices: { yes: 0.67, no: 0.33 },
  },
  {
    id: '2',
    question: 'Will ETH reach $5,000 before July 2025?',
    yesPrice: 0.42,
    noPrice: 0.58,
    volume: 890000,
    liquidity: 95000,
    endDate: '2025-07-01T00:00:00Z',
    status: 'active',
    category: 'Crypto',
    outcomePrices: { yes: 0.42, no: 0.58 },
  },
  {
    id: '3',
    question: 'Will Solana TVL exceed $10B in 2025?',
    yesPrice: 0.55,
    noPrice: 0.45,
    volume: 320000,
    liquidity: 45000,
    endDate: '2025-12-31T23:59:59Z',
    status: 'active',
    category: 'DeFi',
    outcomePrices: { yes: 0.55, no: 0.45 },
  },
  {
    id: '4',
    question: 'Will Fed cut rates in Q2 2025?',
    yesPrice: 0.72,
    noPrice: 0.28,
    volume: 1560000,
    liquidity: 220000,
    endDate: '2025-06-30T23:59:59Z',
    status: 'active',
    category: 'Macro',
    outcomePrices: { yes: 0.72, no: 0.28 },
  },
];

export const useMarketStore = create<MarketState>((set, get) => ({
  markets: MOCK_MARKETS,
  selectedMarket: null,
  isLoading: false,
  error: null,
  useMockData: true,

  setMarkets: (markets) => set({ markets }),

  selectMarket: (market) => set({ selectedMarket: market }),

  loadMarkets: async () => {
    set({ isLoading: true, error: null });
    try {
      const markets = await fetchPolymarketMarkets({ limit: 50 });
      set({ markets, useMockData: false, isLoading: false });
    } catch (polyErr) {
      try {
        const markets = await fetchMarkets();
        set({ markets, useMockData: false, isLoading: false });
      } catch (apiErr) {
        set({
          useMockData: true,
          isLoading: false,
          error:
            apiErr instanceof Error
              ? apiErr.message
              : 'Failed to load markets. Using mock data.',
        });
      }
    }
  },

  updateTicker: (update) => {
    set((state) => ({
      markets: state.markets.map((m) =>
        m.id === update.marketId
          ? {
              ...m,
              yesPrice: update.yesPrice,
              noPrice: update.noPrice,
              volume: update.volume,
              outcomePrices: { yes: update.yesPrice, no: update.noPrice },
            }
          : m
      ),
      selectedMarket:
        state.selectedMarket?.id === update.marketId
          ? {
              ...state.selectedMarket,
              yesPrice: update.yesPrice,
              noPrice: update.noPrice,
              volume: update.volume,
              outcomePrices: { yes: update.yesPrice, no: update.noPrice },
            }
          : state.selectedMarket,
    }));
  },

  subscribeToMarket: (marketId) => {
    wsService.connect().catch(() => {});
    const handler = (update: TickerUpdate) => get().updateTicker(update);
    wsService.subscribeTicker(marketId, handler);
    return () => wsService.unsubscribeTicker(marketId, handler);
  },
}));
