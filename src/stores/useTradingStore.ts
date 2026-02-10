import { create } from 'zustand';
import type { Market, Order, Position } from '../types';
import { placeOrder as apiPlaceOrder, fetchPositions } from '../services/apiClient';

interface TradingState {
  orders: Order[];
  positions: Position[];
  isLoading: boolean;
  // Actions
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  setPositions: (positions: Position[]) => void;
  loadPositions: (wallet?: string) => Promise<void>;
  placeOrder: (params: {
    market: Market;
    side: 'yes' | 'no';
    price: number;
    size: number;
  }) => Promise<Order>;
}

const MOCK_POSITIONS: Position[] = [
  {
    id: 'p1',
    marketId: '1',
    marketQuestion: 'Will BTC exceed $100,000 by end of 2025?',
    side: 'yes',
    avgPrice: 0.62,
    size: 100,
    currentPrice: 0.67,
    pnl: 5,
    pnlPercent: 8.06,
    createdAt: new Date().toISOString(),
  },
];

export const useTradingStore = create<TradingState>((set, get) => ({
  orders: [],
  positions: MOCK_POSITIONS,
  isLoading: false,

  addOrder: (order) =>
    set((s) => ({ orders: [order, ...s.orders] })),

  updateOrder: (id, updates) =>
    set((s) => ({
      orders: s.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    })),

  setPositions: (positions) => set({ positions }),

  placeOrder: async ({ market, side, price, size }) => {
    const marketId = market.id;
    const pendingOrder: Order = {
      id: `ord_${Date.now()}`,
      marketId,
      side,
      outcome: side,
      price,
      size,
      filledSize: 0,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ orders: [pendingOrder, ...s.orders], isLoading: true }));
    try {
      if (market.clobTokenIds) {
        const { placePolymarketOrder } = await import('../services/polymarketOrder');
        const result = await placePolymarketOrder({ market, side, price, size });
        const order: Order = {
          ...pendingOrder,
          id: result.orderID,
          status: 'pending',
        };
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === pendingOrder.id ? order : o
          ),
          isLoading: false,
        }));
        return order;
      }
      const order = await apiPlaceOrder({ marketId, side, price, size });
      set((s) => ({
        orders: s.orders.map((o) =>
          o.id === pendingOrder.id ? order : o
        ),
        isLoading: false,
      }));
      return order;
    } catch (err) {
      set((s) => ({
        orders: s.orders.map((o) =>
          o.id === pendingOrder.id ? { ...o, status: 'cancelled' as const } : o
        ),
        isLoading: false,
      }));
      throw err;
    }
  },

  loadPositions: async (wallet?: string) => {
    try {
      const positions = await fetchPositions(wallet);
      set({ positions });
    } catch {
      // keep existing mock positions on failure
    }
  },
}));
