use axum::{
    extract::{Path, Query},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::{sync::Arc, time::{SystemTime, UNIX_EPOCH}};
use tokio::sync::RwLock;
use tower_http::cors::{Any, CorsLayer};

#[derive(Clone, Debug, Serialize, Deserialize)]
struct Market {
    id: String,
    question: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    description: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    image_url: Option<String>,
    yes_price: f64,
    no_price: f64,
    volume: f64,
    liquidity: f64,
    end_date: String,
    status: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    category: Option<String>,
    outcome_prices: OutcomePrices,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct OutcomePrices {
    yes: f64,
    no: f64,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct Order {
    id: String,
    market_id: String,
    side: String,
    outcome: String,
    price: f64,
    size: f64,
    filled_size: f64,
    status: String,
    created_at: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct Position {
    id: String,
    market_id: String,
    market_question: String,
    side: String,
    avg_price: f64,
    size: f64,
    current_price: f64,
    pnl: f64,
    pnl_percent: f64,
    created_at: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PlaceOrderRequest {
    market_id: String,
    side: String,
    price: f64,
    size: f64,
}

#[derive(Deserialize)]
struct PositionsQuery {
    #[allow(dead_code)]
    wallet: Option<String>,
}

fn initial_markets() -> Vec<Market> {
    vec![
        Market {
            id: "1".into(),
            question: "Will BTC exceed $100,000 by end of 2025?".into(),
            description: None,
            image_url: None,
            yes_price: 0.67,
            no_price: 0.33,
            volume: 2_450_000.0,
            liquidity: 180_000.0,
            end_date: "2025-12-31T23:59:59Z".into(),
            status: "active".into(),
            category: Some("Crypto".into()),
            outcome_prices: OutcomePrices {
                yes: 0.67,
                no: 0.33,
            },
        },
        Market {
            id: "2".into(),
            question: "Will ETH reach $5,000 before July 2025?".into(),
            description: None,
            image_url: None,
            yes_price: 0.42,
            no_price: 0.58,
            volume: 890_000.0,
            liquidity: 95_000.0,
            end_date: "2025-07-01T00:00:00Z".into(),
            status: "active".into(),
            category: Some("Crypto".into()),
            outcome_prices: OutcomePrices {
                yes: 0.42,
                no: 0.58,
            },
        },
        Market {
            id: "3".into(),
            question: "Will Solana TVL exceed $10B in 2025?".into(),
            description: None,
            image_url: None,
            yes_price: 0.55,
            no_price: 0.45,
            volume: 320_000.0,
            liquidity: 45_000.0,
            end_date: "2025-12-31T23:59:59Z".into(),
            status: "active".into(),
            category: Some("DeFi".into()),
            outcome_prices: OutcomePrices {
                yes: 0.55,
                no: 0.45,
            },
        },
        Market {
            id: "4".into(),
            question: "Will Fed cut rates in Q2 2025?".into(),
            description: None,
            image_url: None,
            yes_price: 0.72,
            no_price: 0.28,
            volume: 1_560_000.0,
            liquidity: 220_000.0,
            end_date: "2025-06-30T23:59:59Z".into(),
            status: "active".into(),
            category: Some("Macro".into()),
            outcome_prices: OutcomePrices {
                yes: 0.72,
                no: 0.28,
            },
        },
    ]
}

fn to_json_market(m: &Market) -> serde_json::Value {
    serde_json::json!({
        "id": m.id,
        "question": m.question,
        "yesPrice": m.yes_price,
        "noPrice": m.no_price,
        "volume": m.volume,
        "liquidity": m.liquidity,
        "endDate": m.end_date,
        "status": m.status,
        "category": m.category,
        "outcomePrices": { "yes": m.outcome_prices.yes, "no": m.outcome_prices.no }
    })
}

#[derive(Clone)]
struct AppState {
    markets: Arc<RwLock<Vec<Market>>>,
    orders: Arc<RwLock<Vec<Order>>>,
    positions: Arc<RwLock<Vec<Position>>>,
}

#[tokio::main]
async fn main() {
    let state = AppState {
        markets: Arc::new(RwLock::new(initial_markets())),
        orders: Arc::new(RwLock::new(vec![])),
        positions: Arc::new(RwLock::new(vec![])),
    };

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        .route("/api/markets", get(list_markets))
        .route("/api/markets/:id", get(get_market))
        .route("/api/orders", post(place_order))
        .route("/api/positions", get(list_positions))
        .layer(cors)
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3010").await.unwrap();
    println!("API listening on http://0.0.0.0:3010");
    axum::serve(listener, app).await.unwrap();
}

async fn list_markets(axum::extract::State(state): axum::extract::State<AppState>) -> Json<Vec<serde_json::Value>> {
    let markets = state.markets.read().await;
    Json(markets.iter().map(to_json_market).collect())
}

async fn get_market(
    axum::extract::State(state): axum::extract::State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let markets = state.markets.read().await;
    let m = markets.iter().find(|x| x.id == id);
    match m {
        Some(m) => Ok(Json(to_json_market(m))),
        None => Err(StatusCode::NOT_FOUND),
    }
}

async fn place_order(
    axum::extract::State(state): axum::extract::State<AppState>,
    Json(req): Json<PlaceOrderRequest>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let markets = state.markets.read().await;
    let market = markets.iter().find(|m| m.id == req.market_id);
    let Some(market) = market else {
        return Err(StatusCode::NOT_FOUND);
    };

    let ts = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_millis();
    let order_id = format!("ord_{}", ts);

    let current_price = if req.side == "yes" {
        market.yes_price
    } else {
        market.no_price
    };

    let order = Order {
        id: order_id.clone(),
        market_id: req.market_id.clone(),
        side: req.side.clone(),
        outcome: req.side.clone(),
        price: req.price,
        size: req.size,
        filled_size: req.size,
        status: "filled".into(),
        created_at: chrono::Utc::now().to_rfc3339(),
    };

    // Add position
    let pnl = (current_price - req.price) * req.size;
    let pnl_percent = if req.price > 0.0 {
        ((current_price - req.price) / req.price) * 100.0
    } else {
        0.0
    };

    let position = Position {
        id: format!("p_{}", ts),
        market_id: req.market_id.clone(),
        market_question: market.question.clone(),
        side: req.side.clone(),
        avg_price: req.price,
        size: req.size,
        current_price,
        pnl,
        pnl_percent,
        created_at: chrono::Utc::now().to_rfc3339(),
    };

    {
        let mut orders = state.orders.write().await;
        orders.push(order.clone());
    }
    {
        let mut positions = state.positions.write().await;
        positions.push(position);
    }

    Ok(Json(serde_json::json!({
        "id": order.id,
        "marketId": order.market_id,
        "side": order.side,
        "outcome": order.outcome,
        "price": order.price,
        "size": order.size,
        "filledSize": order.filled_size,
        "status": order.status,
        "createdAt": order.created_at
    })))
}

async fn list_positions(
    axum::extract::State(state): axum::extract::State<AppState>,
    Query(_query): Query<PositionsQuery>,
) -> Json<Vec<serde_json::Value>> {
    let positions = state.positions.read().await;
    Json(positions
        .iter()
        .map(|p| {
            serde_json::json!({
                "id": p.id,
                "marketId": p.market_id,
                "marketQuestion": p.market_question,
                "side": p.side,
                "avgPrice": p.avg_price,
                "size": p.size,
                "currentPrice": p.current_price,
                "pnl": p.pnl,
                "pnlPercent": p.pnl_percent,
                "createdAt": p.created_at
            })
        })
        .collect())
}
