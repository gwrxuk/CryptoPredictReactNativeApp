# Crypto Predict API (Rust)

REST API for the crypto-predict mobile app. Serves markets, orders, and positions.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/markets | List prediction markets |
| GET | /api/markets/:id | Get market by ID |
| POST | /api/orders | Place order |
| GET | /api/positions | List positions |

## Run with Docker

From project root:

```bash
docker compose up --build
```

API: http://localhost:3010

## Run locally (Rust)

```bash
cd api
cargo run
```

## Run the app

Point the React Native app at the API:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3010/api npm start
```

For Android emulator, use `http://10.0.2.2:3010/api`. For a physical device, use your machine's LAN IP.
