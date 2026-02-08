# Setup Guide - Getting the Project Running

## Prerequisites

- Node.js 20 LTS
- pnpm 8.15.0 or higher
- Docker and Docker Compose
- PostgreSQL 15 (via Docker)
- Redis 7 (via Docker)
- NATS (via Docker)

## Step 1: Install Dependencies

```bash
pnpm install
```

This will:
- Install all dependencies for all services and packages
- Generate Prisma clients for services that use Prisma

## Step 2: Start Infrastructure

```bash
docker compose up -d
```

This starts:
- PostgreSQL on port 5433
- Redis on port 6379
- NATS on port 4222

Wait for services to be healthy:
```bash
docker compose ps
```

## Step 3: Setup Databases

### Orchestrator Database

```bash
cd services/orchestrator
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
cd ../..
```

### Strategy Service Database

```bash
cd services/strategy-svc
pnpm prisma:generate
pnpm prisma:migrate
cd ../..
```

### Portfolio Service Database

```bash
cd services/portfolio-svc
pnpm prisma:generate
pnpm prisma:migrate
cd ../..
```

## Step 4: Build Packages

The shared packages need to be built first:

```bash
# Build contracts package
cd packages/contracts
pnpm build
cd ../..

# Build utils package
cd packages/utils
pnpm build
cd ../..
```

Or from root:
```bash
pnpm --filter @ai-stock-exchange/contracts build
pnpm --filter @ai-stock-exchange/utils build
```

## Step 5: Create Environment Files

Create `.env` files for each service (or use root `.env`):

### Root `.env` (or `services/orchestrator/.env`)

```bash
NODE_ENV=development
LOG_LEVEL=info

# Database
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=orchestrator

# Redis
REDIS_URL=redis://localhost:6379

# NATS
NATS_URL=nats://localhost:4222

# JWT (keys will be auto-generated on first run)
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# Stripe (optional)
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
```

### Service-specific `.env` files

Each service can have its own `.env` or inherit from root. Key variables:
- `DATABASE_URL` - Only needed for orchestrator, strategy-svc, portfolio-svc
- `REDIS_URL` - Needed for orchestrator, marketdata-svc
- `NATS_URL` - Needed for all services
- `ALPACA_KEY_ID`, `ALPACA_SECRET_KEY` - For executor-svc (optional for now)

## Step 6: Start Services

### Option 1: Start All Services (Development)

From root:
```bash
pnpm dev
```

This runs all services in parallel with watch mode.

### Option 2: Start Services Individually

Terminal 1 - Orchestrator:
```bash
cd services/orchestrator
pnpm dev
```

Terminal 2 - Strategy Service:
```bash
cd services/strategy-svc
pnpm dev
```

Terminal 3 - Executor Service:
```bash
cd services/executor-svc
pnpm dev
```

Terminal 4 - MarketData Service:
```bash
cd services/marketdata-svc
pnpm dev
```

Terminal 5 - Portfolio Service:
```bash
cd services/portfolio-svc
pnpm dev
```

## Step 7: Verify Services

### Orchestrator
- API: http://localhost:3000
- Docs: http://localhost:3000/docs
- Health: http://localhost:3000/healthz

### Test Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "trader@example.com", "password": "trader123"}'
```

## Troubleshooting

### "Cannot find module '@ai-stock-exchange/contracts'"
- Make sure packages are built: `pnpm --filter @ai-stock-exchange/contracts build`
- Reinstall dependencies: `pnpm install`

### "DATABASE_URL is required"
- Create `.env` file with `DATABASE_URL` set
- For services that don't need DB (executor, marketdata), DATABASE_URL is optional

### "Prisma Client not generated"
- Run `pnpm prisma:generate` in the service directory
- Or from root: `pnpm -r exec prisma generate`

### "NATS connection failed"
- Check NATS is running: `docker compose ps`
- Verify NATS_URL in `.env` matches Docker service

### "Port already in use"
- Change PORT in `.env` or stop the conflicting service

## Next Steps

1. **Test API endpoints** via Swagger UI at `/docs`
2. **Implement broker adapters** in executor-svc
3. **Add market data providers** in marketdata-svc
4. **Implement backtesting** in strategy-svc
5. **Add risk checks** in executor-svc







