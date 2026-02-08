# API Quick Reference

Quick reference guide for all API endpoints and NATS message patterns.

---

## 🎛️ Orchestrator Service (HTTP API)

**Base URL:** `http://localhost:3000`  
**Swagger Docs:** `http://localhost:3000/docs`

### Authentication

```bash
# Login
POST /auth/login
Body: { "email": "string", "password": "string" }
Response: { "accessToken": "string", "user": {...} }

# Get Profile
GET /auth/me
Headers: Authorization: Bearer <token>
Response: { "id": "string", "email": "string", ... }
```

### Strategies

```bash
# List Strategies
GET /strategies
Headers: Authorization: Bearer <token>
Response: StrategyDto[]

# Create Strategy
POST /strategies
Headers: Authorization: Bearer <token>
Body: { "name": "string", "code": "string", "params": {} }
Response: StrategyDto

# Run Strategy (Paid Plan Required)
POST /strategies/:id/run
Headers: Authorization: Bearer <token>
Body: { "params": {} }
Response: { "runId": "string", "status": "string" }

# Backtest Strategy
POST /strategies/:id/backtest
Headers: Authorization: Bearer <token>
Body: { "startDate": "string", "endDate": "string", "initialCapital": 100000 }
Response: BacktestResponseDto
```

### Orders (Paid Plan Required)

```bash
# Place Market Order
POST /orders/market
Headers: 
  Authorization: Bearer <token>
  idempotency-key: <optional-key>
Body: { "symbol": "AAPL", "side": "buy", "qty": 10, "type": "market" }
Response: OrderResponseDto

# Place Limit Order
POST /orders/limit
Headers: 
  Authorization: Bearer <token>
  idempotency-key: <optional-key>
Body: { "symbol": "AAPL", "side": "buy", "qty": 10, "type": "limit", "limitPrice": 150.00 }
Response: OrderResponseDto
```

### Market Data

```bash
# Get Quote
GET /market/quotes?symbol=AAPL
Headers: Authorization: Bearer <token>
Response: QuoteResponseDto

# Get Candles
GET /market/candles?symbol=AAPL&tf=1d&limit=500
Headers: Authorization: Bearer <token>
Query Params:
  - symbol: string (required)
  - tf: string (1m, 5m, 15m, 1h, 1d, etc.)
  - limit: number (default: 500, max: 10000)
  - start: string (optional)
  - end: string (optional)
Response: CandlesResponseDto
```

### Health Checks

```bash
# Liveness Probe
GET /healthz
Response: { "status": "ok", "info": {...}, "error": {...} }

# Readiness Probe
GET /readyz
Response: { "status": "ok", "info": {...}, "error": {...} }
```

---

## 🤖 Strategy Service (NATS Microservice)

### Message Patterns

```typescript
// List strategies
Pattern: 'strategy.list'
Request: { userId: string }
Response: StrategyDto[]

// Get strategy
Pattern: 'strategy.get'
Request: { id: string, userId: string }
Response: StrategyDto

// Create strategy
Pattern: 'strategy.create'
Request: StrategyCreateDto
Response: StrategyDto

// Update strategy
Pattern: 'strategy.update'
Request: { id: string, userId: string, data: any }
Response: StrategyDto

// Delete strategy
Pattern: 'strategy.delete'
Request: { id: string, userId: string }
Response: void

// Run strategy
Pattern: 'strategy.run.request'
Request: RunRequestDto
Response: { runId: string, status: string }

// Backtest strategy
Pattern: 'strategy.backtest.request'
Request: BacktestRequestDto
Response: BacktestResponseDto
```

---

## ⚡ Executor Service (NATS Microservice)

### Message Patterns

```typescript
// Place order
Pattern: 'order.place'
Request: PlaceOrderDto & { userId: string, idempotencyKey?: string }
Response: OrderResponseDto
```

### Events Emitted

```typescript
// Order placed
Event: 'order.events.placed'
Payload: OrderPlacedEventDto

// Order rejected
Event: 'order.events.rejected'
Payload: OrderRejectedEventDto
```

---

## 💼 Portfolio Service (NATS Microservice)

### Event Handlers

```typescript
// Handle fill event
Event: 'order.events.fill'
Payload: FillEventDto
Response: void
```

---

## 📊 MarketData Service (NATS Microservice)

### Message Patterns

```typescript
// Get quote
Pattern: 'market.quotes.request'
Request: QuoteRequestDto
Response: QuoteResponseDto

// Get candles
Pattern: 'market.candles.request'
Request: CandlesRequestDto
Response: CandlesResponseDto
```

---

## 📋 Common DTOs

### PlaceOrderDto
```typescript
{
  symbol: string;           // Required
  side: 'buy' | 'sell';     // Required
  type: 'market' | 'limit' | 'stop' | 'stop_limit';  // Required
  qty: number;              // Required, positive
  limitPrice?: number;      // Required for limit orders
  stopPrice?: number;       // Required for stop orders
  timeInForce?: 'day' | 'gtc' | 'opg' | 'cls';  // Default: 'day'
  idempotencyKey?: string;  // Optional
}
```

### StrategyCreateDto
```typescript
{
  name: string;             // Required
  code: string;             // Required (strategy logic)
  params?: Record<string, any>;  // Optional
  status?: 'active' | 'inactive' | 'paused';  // Default: 'active'
}
```

### QuoteResponseDto
```typescript
{
  symbol: string;
  bid: number;
  ask: number;
  last: number;
  volume: number;
  timestamp: Date;
}
```

### CandlesRequestDto
```typescript
{
  symbol: string;           // Required
  tf: string;               // Required (1m, 5m, 15m, 1h, 1d, etc.)
  limit?: number;           // Default: 500, max: 10000
  start?: string | Date;    // Optional
  end?: string | Date;      // Optional
}
```

---

## 🔐 Authentication

All protected endpoints require:
```
Authorization: Bearer <jwt-token>
```

Get token from:
```bash
POST /auth/login
```

---

## 🚨 Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden (Paid Plan Required)
```json
{
  "statusCode": 403,
  "message": "Paid plan required"
}
```

### 400 Bad Request (Validation Error)
```json
{
  "statusCode": 400,
  "code": "VALIDATION_FAILED",
  "message": "Validation failed",
  "details": [
    {
      "field": "symbol",
      "message": "Required"
    }
  ]
}
```

---

## 📚 Full Documentation

For complete details, see:
- [Services Capabilities](./SERVICES_CAPABILITIES.md)
- [Setup Guide](../setup/SETUP.md)
- [Environment Variables](../setup/ENVIRONMENT_VARIABLES.md)





