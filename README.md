# Crypto Predict

A React Native cryptocurrency prediction market app (Polymarket-style) built with Expo. Trade on crypto and macro outcomes with real-time data, polished UI, and Web3-ready architecture.

## Features

- **Markets** – Browse prediction markets with Yes/No outcomes
- **Order Entry** – Place buy orders with instant price feedback
- **Positions** – Track open positions and P&L
- **Portfolio** – Wallet connection (placeholder) and portfolio value
- **Real-time** – WebSocket service for live price updates
- **Polished UI** – Blur effects, fluid animations, dark trading aesthetic

## Tech Stack

- **Expo** (SDK 54) + React Native
- **TypeScript**
- **React Navigation** – Stack + bottom tabs
- **Zustand** – Lightweight state management
- **React Native Reanimated** – Performant animations
- **expo-blur** – Glassmorphism effects
- **expo-linear-gradient** – Gradient probability bars

## Project Structure

```
src/
├── config/          # API, WebSocket, Web3 config
├── types/           # TypeScript types
├── services/
│   ├── WebSocketService.ts   # Real-time ticker & orderbook
│   └── Web3Service.ts        # Wallet integration (placeholder)
├── stores/
│   ├── useMarketStore.ts     # Markets, selected market, ticker updates
│   ├── useTradingStore.ts    # Orders, positions, placeOrder
│   └── useWalletStore.ts     # Wallet connection (placeholder)
├── components/      # Reusable UI
├── screens/         # App screens
├── navigation/      # Root navigator
└── theme/           # Colors, spacing, radius
```

## Setup

**Node.js**: This project requires Node.js 20.19.4+ (React Native 0.81 / Expo 54). Use `nvm use 20` or upgrade Node if needed.

```bash
# Install dependencies (already done)
npm install

# Start Expo dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run in web (for quick testing)
npm run web
```

## Backend (Rust API + Docker)

A Rust API runs in Docker alongside the app:

```bash
docker compose up --build
```

API: http://localhost:3010/api (markets, orders, positions)

The app uses this by default. See `api/README.md` for details.

## Backend (Moltbot Builder - alternative)

The app is wired to the Moltbot builder API at `https://gwrx.co.uk/moltbot-builder`. To build the backend endpoints, submit the task specs:

```bash
./scripts/submit-moltbot-tasks.sh
```

Task specs are in `moltbot-tasks/`. Poll task status:

```bash
curl https://gwrx.co.uk/moltbot-builder/api/tasks/<TASK_ID> \
  -H "Authorization: Bearer 4effcb4eda55107b41716e738bb1c0f19f8026072743da6b"
```

## Environment Variables

Create `.env` (or use Expo env):

- `EXPO_PUBLIC_API_URL` – Backend API base (default: `https://gwrx.co.uk/moltbot-builder/api`)
- `EXPO_PUBLIC_WS_URL` – WebSocket URL for real-time feeds

## Web3 / Wallet

Implemented with **ethers** + **expo-secure-store**:

- **Create wallet** – New EOA with mnemonic backup
- **Import** – Private key or 12/24-word phrase
- **Balance** – ETH balance from RPC (config: `src/config/index.ts` → `WEB3_CONFIG.rpcUrl`)
- **Secure storage** – Private keys in device keychain

See `src/services/Web3Service.ts`, `src/stores/useWalletStore.ts`, `src/components/ConnectWalletModal.tsx`.

## Native Modules

Prebuild has been run. To add custom native code:

```bash
npx expo prebuild   # Generates ios/ and android/
```

Then add modules in:
- **iOS**: `ios/cryptopredict/` (Swift/Obj-C)
- **Android**: `android/app/src/main/java/` (Kotlin/Java)

For reusable Expo modules: `npx create-expo-module my-module`

## License

MIT
