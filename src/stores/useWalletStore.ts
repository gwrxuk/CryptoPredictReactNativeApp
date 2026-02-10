import { create } from 'zustand';
import type { WalletState } from '../types';
import { web3Service } from '../services/Web3Service';

export type ConnectMethod = 'create' | 'import' | 'restore';

interface WalletStore extends WalletState {
  connect: (method?: ConnectMethod, input?: string) => Promise<void>;
  createWallet: () => Promise<string>;
  disconnect: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  loadPersisted: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

export const useWalletStore = create<WalletStore>((set, get) => ({
  address: null,
  balance: '0',
  isConnected: false,
  isConnecting: false,
  error: null,

  clearError: () => set({ error: null }),

  loadPersisted: async () => {
    try {
      const address = await web3Service.loadStoredWallet();
      if (address) {
        const balance = await web3Service.getBalance(address);
        set({
          address,
          balance,
          isConnected: true,
          error: null,
        });
      }
    } catch (err) {
      set({
        address: null,
        balance: '0',
        isConnected: false,
        error: err instanceof Error ? err.message : 'Failed to load wallet',
      });
    }
  },

  createWallet: async () => {
    set({ isConnecting: true, error: null });
    try {
      const { address, mnemonic } = await web3Service.createWallet();
      const balance = await web3Service.getBalance(address);
      set({
        address,
        balance,
        isConnected: true,
        isConnecting: false,
        error: null,
      });
      return mnemonic;
    } catch (err) {
      set({
        isConnecting: false,
        error: err instanceof Error ? err.message : 'Create failed',
      });
      throw err;
    }
  },

  connect: async (method: ConnectMethod = 'import', input?: string) => {
    set({ isConnecting: true, error: null });
    try {
      let address: string;
      switch (method) {
        case 'import':
          if (!input?.trim()) throw new Error('Private key required');
          address = await web3Service.importWallet(input.trim());
          break;
        case 'restore':
          if (!input?.trim()) throw new Error('Mnemonic phrase required');
          address = await web3Service.importFromMnemonic(input.trim());
          break;
        default:
          throw new Error('Invalid connect method');
      }
      const balance = await web3Service.getBalance(address);
      set({
        address,
        balance,
        isConnected: true,
        isConnecting: false,
        error: null,
      });
    } catch (err) {
      set({
        isConnecting: false,
        error: err instanceof Error ? err.message : 'Connection failed',
      });
      throw err;
    }
  },

  disconnect: async () => {
    try {
      try {
        const { clearPolymarketClient } = await import('../services/polymarketOrder');
        clearPolymarketClient();
      } catch {
        // polymarketOrder not loaded yet
      }
      await web3Service.disconnectWallet();
      set({
        address: null,
        balance: '0',
        isConnected: false,
        error: null,
      });
    } catch (err) {
      set({
        address: null,
        balance: '0',
        isConnected: false,
        error: err instanceof Error ? err.message : 'Disconnect failed',
      });
    }
  },

  refreshBalance: async () => {
    const { address } = get();
    if (!address) return;
    try {
      const balance = await web3Service.getBalance(address);
      set({ balance });
    } catch {
      // Keep previous balance on refresh failure
    }
  },
}));
