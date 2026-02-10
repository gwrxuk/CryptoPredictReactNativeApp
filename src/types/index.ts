// Market & Prediction types (Polymarket-style)
export type MarketStatus = 'active' | 'resolved' | 'closed' | 'pending';
export type OrderSide = 'yes' | 'no' | 'long' | 'short';
export type PositionType = 'yes' | 'no';

export interface Market {
  id: string;
  question: string;
  description?: string;
  imageUrl?: string;
  yesPrice: number; // 0-1 probability
  noPrice: number;
  volume: number;
  liquidity: number;
  endDate: string; // ISO
  status: MarketStatus;
  category?: string;
  outcomePrices: { yes: number; no: number };
  /** Polymarket CLOB token IDs for order placement */
  clobTokenIds?: { yes: string; no: string };
  /** Polymarket tick size and negRisk for orders */
  tickSize?: number;
  negRisk?: boolean;
}

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
}

export interface Order {
  id: string;
  marketId: string;
  side: OrderSide;
  outcome: PositionType;
  price: number;
  size: number;
  filledSize: number;
  status: 'pending' | 'filled' | 'partial' | 'cancelled';
  createdAt: string;
  expiresAt?: string;
}

export interface Position {
  id: string;
  marketId: string;
  marketQuestion: string;
  side: PositionType;
  avgPrice: number;
  size: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  createdAt: string;
}

export interface WalletState {
  address: string | null;
  balance: string;
  isConnected: boolean;
  isConnecting: boolean;
}

// WebSocket message types
export interface TickerUpdate {
  marketId: string;
  yesPrice: number;
  noPrice: number;
  volume: number;
  timestamp: number;
}

export interface OrderBookUpdate {
  marketId: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  timestamp: number;
}
