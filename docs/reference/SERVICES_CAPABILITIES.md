# Services Capabilities Reference

Complete overview of all services, their endpoints, message handlers, and capabilities in the Auto-Trading Orchestrator & Services Monorepo.

---

## 🎯 Service Architecture Overview

```
┌─────────────────┐
│   Orchestrator  │  HTTP API Gateway (Port 3000)
│     Service     │  - Authentication & Authorization
└────────┬────────┘  - User Management
         │           - Payment Processing
         │           - API Orchestration
         │
         │ NATS Messages
         │
    ┌────┴──────────────────────────────┐
    │                                    │
┌───▼──────────┐  ┌──────────────┐  ┌───▼──────────┐
│   Strategy   │  │   Executor   │  │  MarketData   │
│   Service  │  │   Service    │  │   Service   │
└──────────────┘  └──────────────┘  └──────────────┘
    │                  │                  │
    │                  │                  │
    └──────────────────┴──────────────────┘
                       │
                ┌──────▼──────┐
                │  Portfolio  │
                │   Service   │
                └─────────────┘
```

---

## 1. 🎛️ Orchestrator Service

**Type:** HTTP REST API  
**Port:** 3000 (default)  
**Technology:** NestJS, Prisma, PostgreSQL, Redis, NATS  
**Documentation:** Swagger UI at `/docs`

### Responsibilities
- API Gateway for all client requests
- Authentication & Authorization (JWT)
- User Management
- Payment Processing (Stripe integration)
- Entitlement Management (Free/Paid plans)
- Service Orchestration (routes requests to microservices via NATS)

### API Endpoints

#### 🔐 Authentication (`/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/login` | Public | User login (returns JWT token) |
| `GET` | `/auth/me` | JWT | Get current user profile |

**Request/Response:**
- `POST /auth/login`: `LoginDto` → `{ accessToken: string, user: UserDto }`
- `GET /auth/me`: Returns current user profile

---

#### 📊 Strategies (`/strategies`)

| Method | Endpoint | Auth | Guard | Description |
|--------|----------|------|-------|-------------|
| `GET` | `/strategies` | JWT | - | List all user strategies |
| `POST` | `/strategies` | JWT | - | Create a new strategy |
| `POST` | `/strategies/:id/run` | JWT | PaidPlan | Request strategy execution |
| `POST` | `/strategies/:id/backtest` | JWT | - | Run backtest for strategy |

**Request/Response:**
- `POST /strategies`: `StrategyCreateDto` → `StrategyDto`
- `POST /strategies/:id/run`: `RunRequestDto` → `{ runId: string, status: string }`
- `POST /strategies/:id/backtest`: `BacktestRequestDto` → `BacktestResponseDto`

**Guards:**
- `JwtAuthGuard`: All endpoints require authentication
- `PaidPlanGuard`: Strategy execution requires paid plan

---

#### 📈 Orders (`/orders`)

| Method | Endpoint | Auth | Guard | Description |
|--------|----------|------|-------|-------------|
| `POST` | `/orders/market` | JWT | PaidPlan | Place market order |
| `POST` | `/orders/limit` | JWT | PaidPlan | Place limit order |

**Request/Response:**
- `POST /orders/market`: `PlaceOrderDto` + `idempotency-key` header → `OrderResponseDto`
- `POST /orders/limit`: `PlaceOrderDto` + `idempotency-key` header → `OrderResponseDto`

**Guards:**
- `JwtAuthGuard`: Authentication required
- `PaidPlanGuard`: Paid plan required for trading

**Features:**
- Idempotency support via `idempotency-key` header
- Routes to Executor Service via NATS (`order.place`)

---

#### 📊 Market Data (`/market`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/market/quotes?symbol=AAPL` | JWT | Get latest quote for symbol |
| `GET` | `/market/candles?symbol=AAPL&tf=1d&limit=500` | JWT | Get candles for symbol |

**Query Parameters:**
- `symbol`: Stock symbol (required)
- `tf`: Time frame (`1m`, `5m`, `15m`, `1h`, `1d`, etc.)
- `limit`: Number of candles (default: 500, max: 10000)
- `start`: Start date (optional)
- `end`: End date (optional)

**Request/Response:**
- `GET /market/quotes`: Returns `QuoteResponseDto`
- `GET /market/candles`: Returns `CandlesResponseDto`

**Features:**
- Routes to MarketData Service via NATS (`market.quotes.request`, `market.candles.request`)

---

#### 💳 Payments (`/webhooks`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/webhooks/stripe` | Public | Stripe webhook endpoint |

**Features:**
- Handles Stripe payment events
- Updates user entitlements automatically
- Processes subscription changes

---

#### 🏥 Health Checks

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/healthz` | Public | Liveness probe (memory checks) |
| `GET` | `/readyz` | Public | Readiness probe (DB, Redis, NATS) |

**Health Checks:**
- Memory heap and RSS
- PostgreSQL connection
- Redis connection
- NATS connection

---

### Internal Services

#### EntitlementsService
- Checks user plan entitlements
- Validates paid plan access
- Updates entitlements from Stripe webhooks

#### PaymentsService
- Handles Stripe webhook events
- Manages subscription lifecycle
- Updates user entitlements

---

## 2. 🤖 Strategy Service

**Type:** Microservice (NATS)  
**Technology:** NestJS, Prisma, PostgreSQL  
**Database:** Strategy-specific schema

### Responsibilities
- Strategy CRUD operations
- Strategy execution management
- Backtesting (TODO: implementation)
- Run tracking and metrics

### Message Handlers (NATS)

| Pattern | Request | Response | Description |
|---------|---------|----------|-------------|
| `strategy.list` | `{ userId: string }` | `StrategyDto[]` | List all strategies for user |
| `strategy.get` | `{ id: string, userId: string }` | `StrategyDto` | Get strategy by ID |
| `strategy.create` | `StrategyCreateDto` | `StrategyDto` | Create new strategy |
| `strategy.update` | `{ id: string, userId: string, data: any }` | `StrategyDto` | Update strategy |
| `strategy.delete` | `{ id: string, userId: string }` | `void` | Delete strategy |
| `strategy.run.request` | `RunRequestDto` | `{ runId: string, status: string }` | Request strategy execution |
| `strategy.backtest.request` | `BacktestRequestDto` | `BacktestResponseDto` | Run backtest |

### Database Models

**Strategy:**
- `id`: Strategy ID
- `userId`: Owner user ID
- `name`: Strategy name
- `code`: Strategy code/logic
- `params`: Strategy parameters (JSON)
- `status`: `active`, `inactive`, `paused`
- `createdAt`, `updatedAt`

**Run:**
- `id`: Run ID
- `strategyId`: Associated strategy
- `status`: `queued`, `running`, `done`, `error`
- `metrics`: Performance metrics (JSON)
- `createdAt`, `updatedAt`

### Capabilities
- ✅ Strategy CRUD operations
- ✅ Run tracking
- ⚠️ Strategy execution (TODO: emit order.place intents)
- ⚠️ Backtesting (TODO: query MarketData for candles)

---

## 3. ⚡ Executor Service

**Type:** Microservice (NATS)  
**Technology:** NestJS, Broker Adapters (Alpaca)  
**Broker:** Alpaca (configurable via adapter pattern)

### Responsibilities
- Order placement with broker
- Risk limit checks
- Order event emission
- Broker adapter abstraction

### Message Handlers (NATS)

| Pattern | Request | Response | Description |
|---------|---------|----------|-------------|
| `order.place` | `PlaceOrderDto & { userId: string, idempotencyKey?: string }` | `OrderResponseDto` | Place order with broker |

### Events Emitted (NATS)

| Event | Payload | Description |
|-------|---------|-------------|
| `order.events.placed` | `OrderPlacedEventDto` | Order successfully placed |
| `order.events.rejected` | `OrderRejectedEventDto` | Order rejected (risk check failed) |

### Broker Adapters

**AlpacaAdapter** (Current implementation)
- `placeOrder()`: Place order with Alpaca
- `cancelOrder()`: Cancel order
- `getOrder()`: Get order status

**BrokerAdapter Interface:**
```typescript
interface BrokerAdapter {
  placeOrder(input: PlaceOrderDto & { idempotencyKey: string }): Promise<{ orderId: string }>;
  cancelOrder(orderId: string): Promise<void>;
  getOrder(orderId: string): Promise<any>;
}
```

### Risk Checks
- ✅ Quantity validation (`qty > 0`)
- ⚠️ Max order size (TODO)
- ⚠️ Max daily loss (TODO)
- ⚠️ Position limits (TODO)

### Capabilities
- ✅ Order placement with broker
- ✅ Risk limit validation
- ✅ Event emission (placed/rejected)
- ⚠️ Alpaca API integration (currently mocked)
- ⚠️ Advanced risk checks (TODO)

---

## 4. 💼 Portfolio Service

**Type:** Microservice (NATS)  
**Technology:** NestJS, Prisma, PostgreSQL  
**Database:** Portfolio-specific schema

### Responsibilities
- Position tracking
- Fill event processing
- Portfolio calculations
- Trade history

### Event Handlers (NATS)

| Event | Payload | Description |
|-------|---------|-------------|
| `order.events.fill` | `FillEventDto` | Process order fill and update positions |

### Database Models

**Fill:**
- `id`: Fill ID
- `accountId`: User account ID
- `orderId`: Associated order ID
- `symbol`: Stock symbol
- `qty`: Quantity filled
- `price`: Fill price
- `ts`: Timestamp
- `commission`: Commission paid

**Position:**
- `id`: Position ID
- `accountId`: User account ID
- `symbol`: Stock symbol
- `qty`: Current quantity
- `avgPrice`: Average price

### Position Management Logic

When a fill event is received:
1. **Record the fill** in the `Fill` table
2. **Update or create position:**
   - If position exists:
     - Update quantity (add for buy, subtract for sell)
     - Recalculate average price (weighted average)
     - Delete position if quantity reaches 0
   - If position doesn't exist and it's a buy:
     - Create new position

### Capabilities
- ✅ Fill event processing
- ✅ Position tracking
- ✅ Average price calculation
- ✅ Trade history (fills)
- ⚠️ Portfolio value calculations (TODO)
- ⚠️ P&L tracking (TODO)

---

## 5. 📊 MarketData Service

**Type:** Microservice (NATS)  
**Technology:** NestJS, Redis  
**Cache:** Redis (1 second TTL for quotes, 60 seconds for candles)

### Responsibilities
- Real-time market data
- Historical candle data
- Data caching
- Market data provider abstraction

### Message Handlers (NATS)

| Pattern | Request | Response | Description |
|---------|---------|----------|-------------|
| `market.quotes.request` | `QuoteRequestDto` | `QuoteResponseDto` | Get latest quote |
| `market.candles.request` | `CandlesRequestDto` | `CandlesResponseDto` | Get historical candles |

### Caching Strategy

**Quotes:**
- Cache key: `quote:{symbol}`
- TTL: 1 second
- Purpose: Reduce API calls for frequently requested symbols

**Candles:**
- Cache key: `candles:{symbol}:{tf}:{limit}`
- TTL: 60 seconds
- Purpose: Cache historical data requests

### Market Data Response

**QuoteResponseDto:**
```typescript
{
  symbol: string;
  bid: number;      // Best bid price
  ask: number;      // Best ask price
  last: number;     // Last trade price
  volume: number;   // Trading volume
  timestamp: Date;
}
```

**CandlesResponseDto:**
```typescript
{
  symbol: string;
  tf: string;      // Time frame
  candles: CandleDto[];
}

// CandleDto
{
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
```

### Capabilities
- ✅ Quote retrieval (currently mocked)
- ✅ Candle retrieval (currently mocked)
- ✅ Redis caching
- ⚠️ Real market data provider integration (TODO: Alpaca, Polygon, etc.)

---

## 🔄 Service Communication Flow

### Order Placement Flow

```
1. Client → Orchestrator: POST /orders/market
   ↓
2. Orchestrator validates:
   - JWT authentication
   - Paid plan entitlement
   ↓
3. Orchestrator → Executor (NATS): order.place
   ↓
4. Executor:
   - Risk checks
   - Place order with broker (Alpaca)
   ↓
5. Executor → NATS Events:
   - order.events.placed (success)
   - order.events.rejected (failure)
   ↓
6. Portfolio Service listens to:
   - order.events.fill (when order fills)
   - Updates positions automatically
```

### Strategy Execution Flow

```
1. Client → Orchestrator: POST /strategies/:id/run
   ↓
2. Orchestrator validates:
   - JWT authentication
   - Paid plan entitlement
   ↓
3. Orchestrator → Strategy Service (NATS): strategy.run.request
   ↓
4. Strategy Service:
   - Creates run record
   - TODO: Emit order.place intents based on strategy logic
   ↓
5. Executor processes orders
   ↓
6. Portfolio updates positions
```

### Market Data Flow

```
1. Client → Orchestrator: GET /market/quotes?symbol=AAPL
   ↓
2. Orchestrator → MarketData Service (NATS): market.quotes.request
   ↓
3. MarketData Service:
   - Checks Redis cache
   - If cached: return cached data
   - If not: fetch from provider (TODO), cache, return
   ↓
4. Response returned to client
```

---

## 🔐 Authentication & Authorization

### JWT Authentication
- **Algorithm:** RS256 (asymmetric)
- **Key Location:** `services/orchestrator/keys/`
- **Token Structure:** Standard JWT with `sub` (user ID) claim

### Guards

**JwtAuthGuard:**
- Validates JWT token
- Extracts user from token
- Required for most endpoints

**PaidPlanGuard:**
- Checks user entitlement
- Requires paid plan
- Used for: Order placement, Strategy execution

**RolesGuard:**
- Role-based access control
- Currently supports: `user`, `admin`

---

## 📦 Data Transfer Objects (DTOs)

All DTOs are defined in `packages/contracts/src/dto/` and validated with Zod schemas.

### Order DTOs
- `PlaceOrderDto`: Order placement request
- `OrderResponseDto`: Order placement response

### Strategy DTOs
- `StrategyCreateDto`: Create strategy request
- `StrategyUpdateDto`: Update strategy request
- `StrategyDto`: Strategy response
- `RunRequestDto`: Strategy execution request
- `BacktestRequestDto`: Backtest request
- `BacktestResponseDto`: Backtest response

### Market Data DTOs
- `QuoteRequestDto`: Quote request
- `QuoteResponseDto`: Quote response
- `CandlesRequestDto`: Candles request
- `CandlesResponseDto`: Candles response
- `CandleDto`: Single candle data

---

## 🚀 Getting Started

### 1. Start Infrastructure
```bash
docker compose up -d
```

### 2. Start All Services
```bash
# Using VS Code Tasks
Ctrl+Shift+P → Tasks: Run Task → Start: All Services

# Or manually
pnpm -r --parallel dev
```

### 3. Access Services
- **Orchestrator API:** http://localhost:3000
- **Swagger Docs:** http://localhost:3000/docs
- **Health Check:** http://localhost:3000/healthz

### 4. Test Authentication
```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password"}'

# Use token in subsequent requests
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer <token>"
```

---

## 📝 TODO / Future Enhancements

### Strategy Service
- [ ] Implement strategy execution logic
- [ ] Emit order.place intents from strategy runs
- [ ] Complete backtesting implementation
- [ ] Query MarketData for historical candles

### Executor Service
- [ ] Complete Alpaca API integration
- [ ] Implement advanced risk checks
- [ ] Add order cancellation
- [ ] Add order status tracking

### Portfolio Service
- [ ] Portfolio value calculations
- [ ] P&L tracking
- [ ] Performance metrics
- [ ] Position history

### MarketData Service
- [ ] Integrate real market data provider (Alpaca/Polygon)
- [ ] WebSocket support for real-time quotes
- [ ] Historical data aggregation

### Orchestrator Service
- [ ] User management endpoints
- [ ] Strategy update/delete endpoints
- [ ] Order history endpoints
- [ ] Portfolio endpoints

---

## 🔗 Related Documentation

- [Setup Guide](../setup/SETUP.md)
- [Environment Variables](../setup/ENVIRONMENT_VARIABLES.md)
- [Quick Start](../setup/QUICK_START.md)
- [Starting Services](../setup/STARTING_SERVICES.md)





