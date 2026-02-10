/**
 * Polymarket CLOB order placement
 * Docs: https://docs.polymarket.com/quickstart/first-order
 * Requires: wallet with USDC on Polygon (chain 137)
 */

import { ClobClient, Side, OrderType } from '@polymarket/clob-client';
import { Wallet } from 'ethers5';
import { web3Service } from './Web3Service';
import type { Market } from '../types';

const CLOB_HOST = 'https://clob.polymarket.com';
const CHAIN_ID = 137; // Polygon
const SIGNATURE_TYPE = 0; // EOA

let cachedClient: ClobClient | null = null;

async function getClobClient(): Promise<ClobClient> {
  if (cachedClient) return cachedClient;

  const pk = await web3Service.getPrivateKey();
  if (!pk) throw new Error('Connect wallet first');

  const key = pk.startsWith('0x') ? pk : `0x${pk}`;
  const signer = new Wallet(key);

  const tempClient = new ClobClient(CLOB_HOST, CHAIN_ID, signer);
  const apiCreds = await tempClient.createOrDeriveApiKey();

  cachedClient = new ClobClient(
    CLOB_HOST,
    CHAIN_ID,
    signer,
    apiCreds,
    SIGNATURE_TYPE,
    signer.address
  );
  return cachedClient;
}

export function clearPolymarketClient(): void {
  cachedClient = null;
}

export interface PolymarketPlaceOrderParams {
  market: Market;
  side: 'yes' | 'no';
  price: number;
  size: number; // number of shares
}

export interface PolymarketOrderResult {
  orderID: string;
  status: string;
}

export async function placePolymarketOrder(
  params: PolymarketPlaceOrderParams
): Promise<PolymarketOrderResult> {
  const { market, side, price, size } = params;

  if (!market.clobTokenIds) {
    throw new Error('Market does not support Polymarket orders');
  }

  const tokenID = side === 'yes' ? market.clobTokenIds.yes : market.clobTokenIds.no;
  const tickSize = market.tickSize ?? 0.01;
  const negRisk = market.negRisk ?? false;

  const client = await getClobClient();

  const response = await client.createAndPostOrder(
    {
      tokenID,
      price,
      size,
      side: Side.BUY,
    },
    { tickSize, negRisk },
    OrderType.GTC
  );

  return {
    orderID: response.orderID ?? response.id ?? '',
    status: response.status ?? 'LIVE',
  };
}
