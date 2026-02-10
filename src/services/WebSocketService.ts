import { API_CONFIG } from '../config';
import type { TickerUpdate, OrderBookUpdate } from '../types';

type MessageHandler<T> = (data: T) => void;

export class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private subscriptions = new Map<string, Set<string>>();
  private tickerHandlers = new Map<string, Set<MessageHandler<TickerUpdate>>>();
  private orderBookHandlers = new Map<string, Set<MessageHandler<OrderBookUpdate>>>();
  private isConnecting = false;

  connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
      return Promise.resolve();
    }
    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(API_CONFIG.wsUrl);
        this.ws.onopen = () => {
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.resubscribeAll();
          resolve();
        };
        this.ws.onmessage = (event) => this.handleMessage(event);
        this.ws.onerror = (e) => {
          this.isConnecting = false;
          reject(e);
        };
        this.ws.onclose = () => {
          this.isConnecting = false;
          this.scheduleReconnect();
        };
      } catch (err) {
        this.isConnecting = false;
        reject(err);
      }
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscriptions.clear();
  }

  subscribeTicker(marketId: string, handler: MessageHandler<TickerUpdate>) {
    if (!this.tickerHandlers.has(marketId)) {
      this.tickerHandlers.set(marketId, new Set());
    }
    this.tickerHandlers.get(marketId)!.add(handler);
    this.sendSubscribe('ticker', marketId);
  }

  unsubscribeTicker(marketId: string, handler: MessageHandler<TickerUpdate>) {
    this.tickerHandlers.get(marketId)?.delete(handler);
    if (this.tickerHandlers.get(marketId)?.size === 0) {
      this.tickerHandlers.delete(marketId);
      this.sendUnsubscribe('ticker', marketId);
    }
  }

  subscribeOrderBook(marketId: string, handler: MessageHandler<OrderBookUpdate>) {
    if (!this.orderBookHandlers.has(marketId)) {
      this.orderBookHandlers.set(marketId, new Set());
    }
    this.orderBookHandlers.get(marketId)!.add(handler);
    this.sendSubscribe('orderbook', marketId);
  }

  unsubscribeOrderBook(marketId: string, handler: MessageHandler<OrderBookUpdate>) {
    this.orderBookHandlers.get(marketId)?.delete(handler);
    if (this.orderBookHandlers.get(marketId)?.size === 0) {
      this.orderBookHandlers.delete(marketId);
      this.sendUnsubscribe('orderbook', marketId);
    }
  }

  private sendSubscribe(channel: string, marketId: string) {
    const key = `${channel}:${marketId}`;
    if (!this.subscriptions.has(key)) {
      this.subscriptions.set(key, new Set());
    }
    this.subscriptions.get(key)!.add(marketId);
    this.send({ type: 'subscribe', channel, marketId });
  }

  private sendUnsubscribe(channel: string, marketId: string) {
    this.subscriptions.delete(`${channel}:${marketId}`);
    this.send({ type: 'unsubscribe', channel, marketId });
  }

  private resubscribeAll() {
    this.subscriptions.forEach((_, key) => {
      const [channel, marketId] = key.split(':');
      this.send({ type: 'subscribe', channel, marketId });
    });
  }

  private send(payload: object) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private handleMessage(event: MessageEvent) {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'ticker' && msg.data) {
        this.tickerHandlers.get(msg.data.marketId)?.forEach((h) => h(msg.data));
      } else if (msg.type === 'orderbook' && msg.data) {
        this.orderBookHandlers.get(msg.data.marketId)?.forEach((h) => h(msg.data));
      }
    } catch {
      // ignore parse errors
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      setTimeout(() => this.connect(), Math.min(delay, 30000));
    }
  }
}

export const wsService = new WebSocketService();
