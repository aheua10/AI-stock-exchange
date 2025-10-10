# Auto‑Trading Orchestrator & Services — Monorepo Spec (Node.js + NestJS)

This document is a production‑ready spec you can drop into a repo for **Cursor/Lovable** to scaffold the project. It defines architecture, folders, APIs, DTOs, events, tests, CI, and local infra for an **automated trading platform**.

> **Key decision from stakeholder:** *There is no separate user‑service.* The **Orchestrator** owns **User Management** (auth, entitlements, payment status) and coordinates the other services.

---

## 1) Tech Stack

- **Runtime:** Node.js **20 LTS** (ES2023)
- **Lang:** TypeScript **5.x**
- **Framework:** NestJS **10.x** (HTTP + Microservices)
- **Package manager:** **pnpm** (workspaces)
- **Transport (service‑to‑service):** **NATS** (Nest microservices `@nestjs/microservices`)
- **DB:** Postgres 15 (Orchestrator/Strategy/Portfolio), Redis 7 (cache + rate limit + queues)
- **ORM:** Prisma 5.x
- **Tests:** Jest 29, `@nestjs/testing`, **Supertest** for e2e, **Testcontainers** for DB/NATS in CI
- **Schema/Contracts:** Zod for DTO validation + OpenAPI (Swagger) in Orchestrator
- **Logging:** pino + pino‑http
- **Metrics/Tracing:** OpenTelemetry (OTLP exporter)
- **Auth:** JWT (RS256), RBAC (roles: `admin`, `trader`, `viewer`)
- **Docs:** Swagger UI (`/docs`) + Redoc build
- **Lint/Format:** ESLint + Prettier + Husky + lint‑staged

---

## 2) High‑Level Architecture

```
+-------------------+        HTTP/WS        +---------------------+
|  Frontend (Web)   |  <------------------> |    Orchestrator     |
|  Next.js/Angular  |   AuthN/AuthZ, APIs   |  (Nest HTTP + NATS) |
+-------------------+                       +----------+----------+
                                                     NATS
                                                     |
       +----------------------+----------------------+----------------------+
       |                      |                      |                      |
+--------------+     +----------------+      +----------------+     +----------------+
| Strategy Svc |     | Executor Svc   |      | MarketData Svc |     | Portfolio Svc |
|  (Nest+NATS) |     | (Nest+NATS)    |      |  (Nest+NATS)   |     |  (Nest+NATS)  |
+--------------+     +----------------+      +----------------+     +----------------+
       |                       |                       |                      |
   Postgres               Broker APIs              Market APIs             Postgres
                         (e.g., Alpaca)            (e.g., Alpaca,         (positions,
                                                  Polygon, Finnhub)        PnL, fills)

Optional: Webhook Svc (Stripe/Broker webhooks) -> publishes NATS events consumed by Orchestrator/Portfolio/Strategy.
```

**Responsibility split**
- **Orchestrator**: Auth, user mgmt, payments/entitlements check, API gateway, rate limiting, request/response aggregation, OpenAPI.
- **Strategy Service**: CRUD strategies; compile/simulate; schedule runs; emits `strategy.run.request` → Executor; consumes `order.fill.*` to update stats.
- **Executor Service**: Normalizes & sends orders to broker; enforces risk limits; retries; emits `order.placed`, `order.rejected`, `order.filled`.
- **MarketData Service**: Unified quotes/candles/indicators; local cache; backtest data loader.
- **Portfolio Service**: Accounts, positions, PnL, ledger; subscribes to fills and broker account updates.
- **Webhook Service (optional)**: Stripe subscription updates + broker webhooks; publishes canonical events.

---

## 3) Monorepo Layout (pnpm workspaces)

```
repo/
├─ package.json                # pnpm workspaces root
├─ pnpm-workspace.yaml
├─ tsconfig.base.json
├─ .editorconfig
├─ .eslintignore / .eslintrc.cjs / .prettierrc
├─ .husky/                     # pre-commit hooks (lint+typecheck)
├─ docker-compose.yml          # local infra: postgres, redis, nats, jaeger, etc.
├─ .github/workflows/ci.yaml   # build+test+lint+e2e
├─ docs/                       # this spec, ADRs, diagrams
│  └─ ADR-0001-architecture.md
└─ services/
   ├─ orchestrator/
   │  ├─ src/
   │  │  ├─ main.ts
   │  │  ├─ app.module.ts
   │  │  ├─ modules/
   │  │  │  ├─ auth/
   │  │  │  ├─ users/
   │  │  │  ├─ payments/
   │  │  │  ├─ strategies/    # proxy to Strategy Svc; policy checks
   │  │  │  ├─ orders/        # proxy to Executor Svc; risk policy
   │  │  │  └─ marketdata/    # proxy to MarketData Svc
   │  │  ├─ common/
   │  │  │  ├─ dto/
   │  │  │  ├─ guards/
   │  │  │  ├─ interceptors/
   │  │  │  └─ filters/
   │  │  └─ infra/
   │  │     ├─ nats.client.ts
   │  │     ├─ prisma/
   │  │     │  ├─ schema.prisma
   │  │     │  └─ seed.ts
   │  ├─ test/
   │  │  ├─ unit/
   │  │  └─ e2e/
   │  ├─ prisma/
   │  ├─ swagger.ts
   │  ├─ Dockerfile
   │  ├─ nest-cli.json
   │  ├─ package.json
   │  └─ tsconfig.json
   ├─ strategy-svc/
   ├─ executor-svc/
   ├─ marketdata-svc/
   └─ portfolio-svc/

packages/
├─ contracts/       # zod schemas, TypeScript types for msgs & DTOs
├─ utils/           # shared utils (logger, env, tracing)
└─ config/          # shared config loaders
```

---

## 4) Environments & Config

**Root `.env.example`** (copy to each service as needed):

```bash
# Common
NODE_ENV=development
LOG_LEVEL=info
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318

# NATS
NATS_URL=nats://nats:4222
NATS_USER=
NATS_PASS=

# Postgres
PGHOST=postgres
PGPORT=5432
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader
DATABASE_URL=postgresql://trader:trader@postgres:5432/trader?schema=public

# Redis
REDIS_URL=redis://redis:6379

# Auth
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# Payments (Stripe)
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=price_xxx

# Brokers (Executor)
ALPACA_KEY_ID=
ALPACA_SECRET_KEY=
ALPACA_BASE_URL=https://paper-api.alpaca.markets
```

---

## 5) Local Infrastructure — `docker-compose.yml`

- Postgres (port 5432) seeded
- Redis (6379)
- NATS (4222)
- Jaeger (OTEL tracing) optional

> **Action:** `docker compose up -d` before running services.

---

## 6) Orchestrator (Nest HTTP + NATS Client)

### Responsibilities
- Authenticate via JWT; verify **active subscription** via Payments module.
- Rate‑limit per user (Redis).
- Present **OpenAPI** for all public endpoints.
- Fan‑out to Strategy/Executor/MarketData with **NATS request/reply**.

### Example Controllers

#### `AuthController`
- `POST /auth/login` → returns JWT (stubbed for local dev)
- `GET /auth/me` → returns user profile & entitlements

#### `StrategiesController`
- `GET /strategies` → list user strategies (proxy to Strategy Svc)
- `POST /strategies` → create strategy
- `POST /strategies/:id/run` → request execution (validates paid plan)
- `POST /strategies/:id/backtest` → runs backtest via MarketData Svc

#### `OrdersController`
- `POST /orders/market` → place market order via Executor
- `POST /orders/limit` → place limit order

#### `MarketDataController`
- `GET /market/quotes?symbol=MSFT` → latest quote
- `GET /market/candles?symbol=MSFT&tf=1m&limit=500` → candles

### Example DTO (Zod)

```ts
// packages/contracts/src/dto/place-order.dto.ts
import { z } from 'zod';
export const PlaceOrderDto = z.object({
  symbol: z.string().min(1),
  side: z.enum(['buy','sell']),
  type: z.enum(['market','limit','stop','stop_limit']),
  qty: z.number().positive(),
  limitPrice: z.number().optional(),
  stopPrice: z.number().optional(),
  timeInForce: z.enum(['day','gtc','opg','cls']).default('day'),
});
export type PlaceOrderDto = z.infer<typeof PlaceOrderDto>;
```

### Example Controller Snippet

```ts
// services/orchestrator/src/modules/orders/orders.controller.ts
@Post('market')
@UseGuards(JwtAuthGuard, PaidPlanGuard)
async market(@Body(new ZodValidationPipe(PlaceOrderDto)) body: PlaceOrderDto, @Req() req) {
  return this.ordersService.placeMarketOrder({ ...body, userId: req.user.sub });
}
```

### NATS Message Patterns (Contracts)

- `strategy.list:{userId}` → returns Strategy[]
- `strategy.create` (payload StrategyCreate)
- `strategy.run.request` (payload RunRequest)
- `market.candles.request` (payload CandlesRequest)
- `order.place` (payload PlaceOrderDto)
- `order.events.fill` (payload FillEvent) — *published by Executor*

All payloads/types live in **`packages/contracts`**.

---

## 7) Strategy Service

**Endpoints (NATS):**
- `strategy.list` / `strategy.get` / `strategy.create` / `strategy.update` / `strategy.delete`
- `strategy.backtest.request` → queries MarketData for candles; returns equity curve & stats (CAGR, Sharpe, MaxDD)
- `strategy.run.request` → emits `order.place` intents for Executor

**DB Models (Prisma)**
- `User` (replicated by Orchestrator id)
- `Strategy` { id, userId, name, code, params JSON, status, createdAt }
- `Run` { id, strategyId, status: queued|running|done|error, metrics JSON }

---

## 8) Executor Service

**Responsibilities:** normalize to broker(s), apply **risk checks** (max order size, max daily loss), idempotency keys, retries, publish events.

**NATS:**
- `order.place` → places with broker, returns order id
- publishes `order.events.{placed|rejected|filled|canceled}`

**Config:** support **Alpaca** first; adapter interface for future brokers.

---

## 9) MarketData Service

**Responsibilities:** unified candles/quotes, indicator calc, backtest data windows, caching.

**NATS:**
- `market.quotes.request` { symbol }
- `market.candles.request` { symbol, tf, start, end, limit }

---

## 10) Portfolio Service

Tracks accounts, positions, PnL; consumes `order.events.fill` and broker account updates.

**DB Models**
- `Account` { id, userId, broker, status }
- `Position` { id, accountId, symbol, qty, avgPrice }
- `Fill` { id, accountId, orderId, symbol, qty, price, ts }

---

## 11) Security & Policies

- **JWT RS256** with rotating keys
- **RBAC** guards (`RolesGuard`)
- **PaidPlanGuard** checks entitlement (via Stripe or internal table)
- **Rate limiting** via Redis (per IP and per user)
- **Idempotency** on order placement (header `Idempotency-Key`)
- **Secrets** in `.env` + GitHub Encrypted Secrets

---

## 12) Error Model

All HTTP responses from Orchestrator:

```json
{
  "ok": false,
  "error": {
    "code": "ORDER_REJECTED",
    "message": "Insufficient buying power",
    "details": { "orderId": "..." }
  }
}
```

Common codes: `UNAUTHORIZED`, `FORBIDDEN`, `RATE_LIMITED`, `VALIDATION_FAILED`, `ORDER_REJECTED`, `BROKER_UNAVAILABLE`, `NOT_FOUND`.

---

## 13) Testing Strategy

### Unit (Jest)
- Pure services with mocked dependencies
- Zod DTO tests (valid/invalid)

### e2e (Supertest + Testcontainers)
- Spin Postgres/Redis/NATS containers per suite
- Start Orchestrator HTTP + mock NATS responders for other svcs

**Example e2e skeleton**
```ts
// services/orchestrator/test/e2e/app.e2e-spec.ts
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Orchestrator e2e', () => {
  let app;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = (await moduleRef.createNestApplication()).init();
  });
  afterAll(async () => { await app.close(); });

  it('/auth/me (GET) should 401 without token', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });
});
```

---

## 14) Dev Workflow & Scripts

Root `package.json` scripts:

```json
{
  "scripts": {
    "postinstall": "pnpm -r exec prisma generate",
    "build": "pnpm -r build",
    "dev": "pnpm -r --parallel dev",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test",
    "test:e2e": "pnpm -r test:e2e",
    "format": "prettier --write ."
  }
}
```

Service `package.json` scripts (example Orchestrator):

```json
{
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main.js",
    "start:prod": "NODE_ENV=production node dist/main.js",
    "lint": "eslint .",
    "test": "jest --passWithNoTests",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  }
}
```

---

## 15) Scaffolding Commands (Cursor can run)

```bash
# 1) Init
pnpm init -y
pnpm dlx @nestjs/cli new orchestrator --package-manager=pnpm --strict
pnpm dlx @nestjs/cli new strategy-svc --package-manager=pnpm --strict
pnpm dlx @nestjs/cli new executor-svc --package-manager=pnpm --strict
pnpm dlx @nestjs/cli new marketdata-svc --package-manager=pnpm --strict
pnpm dlx @nestjs/cli new portfolio-svc --package-manager=pnpm --strict

# 2) Add libs
pnpm add -w zod pino pino-http @nestjs/config @nestjs/swagger swagger-ui-express
pnpm add -w @nestjs/microservices nats
pnpm add -w @prisma/client
pnpm add -w -D prisma @types/pino jest @types/jest ts-jest supertest @types/supertest testcontainers @types/node

# 3) Prisma init per service (example orchestrator)
cd services/orchestrator && pnpm dlx prisma init --datasource-provider postgresql && cd -
```

---

## 16) OpenAPI (Swagger) Setup

- Orchestrator exposes `/docs` with Swagger UI and `/docs-json` (OpenAPI 3.1). Include bearer auth.

```ts
// services/orchestrator/src/swagger.ts
const config = new DocumentBuilder()
  .setTitle('Trading Orchestrator API')
  .setDescription('Gateway for strategies, orders, market data')
  .setVersion('0.1.0')
  .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
  .build();
```

---

## 17) CI (GitHub Actions) — `./.github/workflows/ci.yaml`

- Matrix on Node 20
- Steps: checkout, setup pnpm, install, lint, build, unit tests, e2e with Testcontainers
- Cache pnpm store

```yaml
name: CI
on: [push, pull_request]
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm build
      - run: pnpm test
      - run: pnpm test:e2e
```

---

## 18) Observability

- **Health**: `/healthz` (liveness), `/readyz` (readiness) on Orchestrator; NATS ping in readiness.
- **Tracing**: OTEL SDK enabled via env; export to collector (Jaeger/Tempo).
- **Logs**: pino JSON; one line per request; include correlation id from header `x-request-id`.

---

## 19) Example Prisma Schema (Orchestrator excerpt)

```prisma
// services/orchestrator/src/infra/prisma/schema.prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql" url = env("DATABASE_URL") }

model User {
  id        String  @id @default(cuid())
  email     String  @unique
  role      String  @default("trader")
  status    String  @default("active")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Entitlement {
  id        String  @id @default(cuid())
  userId    String
  plan      String
  active    Boolean @default(true)
  updatedAt DateTime @updatedAt
  user      User    @relation(fields: [userId], references: [id])
}
```

---

## 20) Example Broker Adapter Interface (Executor)

```ts
export interface BrokerAdapter {
  placeOrder(input: PlaceOrderDto & { idempotencyKey: string }): Promise<{ orderId: string }>
  cancelOrder(orderId: string): Promise<void>
  getOrder(orderId: string): Promise<BrokerOrder>
}
```

---

## 21) Runtime Policies

- **Time‑in‑force defaults:** `day`
- **Risk limits (configurable):** per‑user max daily loss, per‑order notional limit, allowed symbols list
- **Scheduling:** Strategy Svc may use BullMQ (Redis) or simple CRON for periodic runs

---

## 22) Deploy Notes

- Containerize each service; build with multi‑stage Dockerfiles
- Use a single **Helm chart** or K8s manifests per service (liveness/readiness + secrets + HPA)
- Secrets via K8s sealed secrets or cloud manager (GCP Secret Manager / AWS Secrets Manager)

---

## 23) Cursor/Lovable Prompt (copy‑paste)

```
You are building a Node.js 20 + NestJS 10 monorepo (pnpm workspaces) for an automated trading platform. Use the spec in /docs to scaffold:
- Create services: orchestrator, strategy-svc, executor-svc, marketdata-svc, portfolio-svc.
- Add shared packages: contracts (Zod DTOs & NATS message types), utils (logger/env/tracing), config.
- Orchestrator: HTTP API with JWT auth, RBAC, rate limiting, OpenAPI at /docs; NATS client to other svcs; Prisma Postgres; Redis cache; PaidPlanGuard placeholder; routes for auth, strategies, orders, market data; health endpoints.
- Other svcs: Nest microservices (NATS transport) with Prisma where relevant; implement patterns & DTOs from packages/contracts; seed minimal schemas.
- Add docker-compose with postgres, redis, nats, jaeger; service Dockerfiles; pnpm scripts; Jest + Supertest + Testcontainers; GitHub Actions CI.
- Ensure lint, build, test all pass. Generate example e2e test for orchestrator (/auth/me 401 without token).
```

---

## 24) Acceptance Checklist

- [ ] `docker compose up -d` brings infra online
- [ ] `pnpm install && pnpm dev` runs all services locally
- [ ] `/docs` available in Orchestrator; OpenAPI includes auth + strategies + orders + market
- [ ] Unit tests green; e2e smoke test green
- [ ] NATS request/reply works between Orchestrator ↔ Strategy/Executor/MarketData
- [ ] Orders rejected if user lacks active entitlement
- [ ] Idempotency respected for `order.place`

---

## 25) Next Steps (later)

- Add Webhook service for Stripe + broker webhooks
- Add Broker OAuth connect flow
- Add multi‑broker support (adapter registry)
- Add backtesting engine with walk‑forward, slippage model, fees
- Add UI (Next.js) consuming the Orchestrator OpenAPI

