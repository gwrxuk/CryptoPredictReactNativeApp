/**
 * Polymarket Gamma API - fetch events and markets (no auth required)
 * Docs: https://docs.polymarket.com/developers/gamma-markets-api/fetch-markets-guide
 */

import type { Market } from '../types';

const GAMMA_API = 'https://gamma-api.polymarket.com';

interface GammaMarket {
  id: string;
  question: string;
  description?: string;
  image?: string;
  icon?: string;
  outcomePrices: string;
  clobTokenIds: string;
  volume?: string;
  volumeNum?: number;
  liquidity?: string;
  liquidityNum?: number;
  endDate?: string;
  active?: boolean;
  closed?: boolean;
  acceptingOrders?: boolean;
  orderPriceMinTickSize?: number;
  negRisk?: boolean;
}

interface GammaEvent {
  id: string;
  title: string;
  markets: GammaMarket[];
}

function parseJsonArray(s: string | undefined): string[] {
  if (!s) return [];
  try {
    const arr = JSON.parse(s);
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
}

function mapGammaMarketToMarket(m: GammaMarket, eventTitle: string): Market {
  const prices = parseJsonArray(m.outcomePrices);
  const tokenIds = parseJsonArray(m.clobTokenIds);
  const yesPrice = parseFloat(prices[0] ?? '0.5') || 0.5;
  const noPrice = parseFloat(prices[1] ?? '0.5') || 0.5;
  const volume = m.volumeNum ?? parseFloat(m.volume ?? '0') ?? 0;
  const liquidity = m.liquidityNum ?? parseFloat(m.liquidity ?? '0') ?? 0;

  return {
    id: m.id,
    question: m.question,
    description: m.description,
    imageUrl: m.image ?? m.icon,
    yesPrice,
    noPrice,
    volume,
    liquidity,
    endDate: m.endDate ?? '',
    status: m.closed ? 'closed' : m.active ? 'active' : 'pending',
    category: eventTitle,
    outcomePrices: { yes: yesPrice, no: noPrice },
    clobTokenIds:
      tokenIds.length >= 2
        ? { yes: tokenIds[0], no: tokenIds[1] }
        : undefined,
    tickSize: m.orderPriceMinTickSize ?? 0.01,
    negRisk: m.negRisk ?? false,
  };
}

export async function fetchPolymarketMarkets(options?: {
  limit?: number;
  active?: boolean;
  closed?: boolean;
}): Promise<Market[]> {
  const params = new URLSearchParams({
    active: String(options?.active ?? true),
    closed: String(options?.closed ?? false),
    limit: String(options?.limit ?? 50),
  });
  const url = `${GAMMA_API}/events?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Polymarket Gamma: ${res.status}`);
  const events: GammaEvent[] = await res.json();

  const markets: Market[] = [];
  for (const event of events) {
    for (const m of event.markets ?? []) {
      if (m.acceptingOrders && !m.closed) {
        markets.push(mapGammaMarketToMarket(m, event.title));
      }
    }
  }
  return markets;
}

export async function fetchPolymarketMarket(id: string): Promise<Market | null> {
  const url = `${GAMMA_API}/markets/${encodeURIComponent(id)}`;
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Polymarket Gamma: ${res.status}`);
  const m: GammaMarket = await res.json();
  return mapGammaMarketToMarket(m, '');
}
