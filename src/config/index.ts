// API & WebSocket endpoints - local Rust API (Docker) or Moltbot
export const API_CONFIG = {
  baseUrl:
    process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3010/api',
  wsUrl:
    process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3010/ws',
};

// Web3 / Wallet config
export const WEB3_CONFIG = {
  chainId: 1,
  rpcUrl: 'https://eth.llamarpc.com',
};
