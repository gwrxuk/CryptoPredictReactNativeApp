import { API_CONFIG } from '../config';
import type { Market, Order, Position } from '../types';

const BASE = API_CONFIG.baseUrl;

const headers: HeadersInit = { 'Content-Type': 'application/json' };

export async function fetchMarkets(): Promise<Market[]> {
  const url = `${BASE}/markets`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Markets: ${res.status}`);
  return res.json();
}

export async function fetchMarket(id: string): Promise<Market | null> {
  const url = `${BASE}/markets/${encodeURIComponent(id)}`;
  const res = await fetch(url, { headers });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Market: ${res.status}`);
  return res.json();
}

export interface PlaceOrderParams {
  marketId: string;
  side: 'yes' | 'no';
  price: number;
  size: number;
}

export async function placeOrder(params: PlaceOrderParams): Promise<Order> {
  const url = `${BASE}/orders`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || `Order: ${res.status}`);
  }
  return res.json();
}

export async function fetchPositions(wallet?: string): Promise<Position[]> {
  const url = wallet
    ? `${BASE}/positions?wallet=${encodeURIComponent(wallet)}`
    : `${BASE}/positions`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Positions: ${res.status}`);
  return res.json();
}
