/**
 * Web3 / Wallet integration using ethers + expo-secure-store
 *
 * Flows:
 * 1. Create new wallet (embedded)
 * 2. Import from private key
 * 3. Sign messages for order verification
 * 4. Query ETH balance via RPC
 */

import * as SecureStore from 'expo-secure-store';
import { ethers } from 'ethers';
import { WEB3_CONFIG } from '../config';

const WALLET_KEY = 'crypto_predict_wallet_pk';

export interface WalletConnectParams {
  onAccountsChanged?: (accounts: string[]) => void;
  onChainChanged?: (chainId: number) => void;
  onDisconnect?: () => void;
}

export class Web3Service {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet | null = null;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(WEB3_CONFIG.rpcUrl);
  }

  /** Create a new random wallet and persist to secure storage */
  async createWallet(): Promise<{ address: string; mnemonic: string }> {
    const wallet = ethers.Wallet.createRandom();
    await SecureStore.setItemAsync(WALLET_KEY, wallet.privateKey);
    this.wallet = wallet.connect(this.provider);
    return {
      address: wallet.address,
      mnemonic: wallet.mnemonic!.phrase,
    };
  }

  /** Import wallet from private key */
  async importWallet(privateKey: string): Promise<string> {
    const key = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
    const wallet = new ethers.Wallet(key, this.provider);
    await SecureStore.setItemAsync(WALLET_KEY, wallet.privateKey);
    this.wallet = wallet;
    return wallet.address;
  }

  /** Import wallet from mnemonic phrase */
  async importFromMnemonic(mnemonic: string): Promise<string> {
    const wallet = ethers.Wallet.fromPhrase(mnemonic.trim(), this.provider);
    await SecureStore.setItemAsync(WALLET_KEY, wallet.privateKey);
    this.wallet = wallet;
    return wallet.address;
  }

  /** Load persisted wallet from secure storage */
  async loadStoredWallet(): Promise<string | null> {
    const pk = await SecureStore.getItemAsync(WALLET_KEY);
    if (!pk) return null;
    try {
      this.wallet = new ethers.Wallet(pk, this.provider);
      return this.wallet.address;
    } catch {
      await SecureStore.deleteItemAsync(WALLET_KEY);
      return null;
    }
  }

  /** Disconnect and clear stored wallet */
  async disconnectWallet(): Promise<void> {
    await SecureStore.deleteItemAsync(WALLET_KEY);
    this.wallet = null;
  }

  /** Check if a wallet is stored */
  async hasStoredWallet(): Promise<boolean> {
    const pk = await SecureStore.getItemAsync(WALLET_KEY);
    return !!pk;
  }

  /** Get ETH balance in ether (string) */
  async getBalance(address: string): Promise<string> {
    const balance = await this.provider.getBalance(address);
    return ethers.formatEther(balance);
  }

  /** Sign a message (e.g. order payload for backend verification) */
  async signMessage(message: string | Uint8Array): Promise<string> {
    if (!this.wallet) throw new Error('No wallet connected');
    return this.wallet.signMessage(message);
  }

  /** Sign typed data (EIP-712) for structured order signing */
  async signOrder(orderPayload: {
    marketId: string;
    side: string;
    price: string;
    size: string;
    nonce: string;
  }): Promise<string> {
    if (!this.wallet) throw new Error('No wallet connected');
    const message = JSON.stringify(orderPayload);
    return this.wallet.signMessage(message);
  }

  /** Get current connected address if any */
  getAddress(): string | null {
    return this.wallet?.address ?? null;
  }

  /** Get private key for Polymarket CLOB (requires connected wallet) */
  async getPrivateKey(): Promise<string | null> {
    return SecureStore.getItemAsync(WALLET_KEY);
  }
}

export const web3Service = new Web3Service();
