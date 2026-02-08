# ✅ Service Setup Complete

All services are now configured and ready to run!

## 🚀 Quick Start

### Step 1: Run Setup Script

```bash
pnpm setup-all
```

This will:
- ✅ Build shared packages (`@ai-stock-exchange/contracts` and `@ai-stock-exchange/utils`)
- ✅ Create all `.env` files for all 5 services
- ✅ Generate Prisma clients for database services
- ✅ Check Docker services

### Step 2: Verify Setup

```bash
pnpm verify
```

This checks:
- ✅ Shared packages are built
- ✅ All `.env` files exist
- ✅ Prisma clients are generated
- ✅ JWT keys (or will be auto-generated)
- ✅ Docker services status

### Step 3: Start Docker (if not running)

```bash
docker compose up -d
```

Wait 10 seconds for services to initialize.

### Step 4: Start All Services

**Option A: VS Code Tasks (Recommended)**
1. Press `Ctrl+Shift+P`
2. Type: `Tasks: Run Task`
3. Select: `Start: All Services (Parallel)`

This will open 5 separate terminal tabs, one for each service.

**Option B: Manual Terminals**

Open 5 terminals and run:

```bash
# Terminal 1: Orchestrator
cd services/orchestrator && pnpm dev

# Terminal 2: Strategy Service
cd services/strategy-svc && pnpm dev

# Terminal 3: Portfolio Service
cd services/portfolio-svc && pnpm dev

# Terminal 4: Executor Service
cd services/executor-svc && pnpm dev

# Terminal 5: MarketData Service
cd services/marketdata-svc && pnpm dev
```

## ✅ Verification

Once all services are running:

1. **Orchestrator**: http://localhost:3000/healthz (should return 200)
2. **API Docs**: http://localhost:3000/docs
3. **Microservices**: Should show "listening on NATS" in their logs

## 📋 Services Overview

| Service | Type | Port | Database |
|---------|------|-----|----------|
| Orchestrator | HTTP | 3000 | ✅ PostgreSQL |
| Strategy Service | Microservice | NATS | ✅ PostgreSQL |
| Portfolio Service | Microservice | NATS | ✅ PostgreSQL |
| Executor Service | Microservice | NATS | ❌ None |
| MarketData Service | Microservice | NATS | ❌ None (uses Redis) |

## 🔧 Troubleshooting

### "Cannot find module '@ai-stock-exchange/contracts'"
```bash
pnpm build:packages
```

### "Prisma Client not generated"
```bash
pnpm --filter @ai-stock-exchange/orchestrator exec prisma:generate
pnpm --filter @ai-stock-exchange/strategy-svc exec prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc exec prisma:generate
```

### "Database connection failed"
1. Check Docker is running: `docker compose ps`
2. Check database logs: `docker compose logs postgres`
3. Verify `.env` files have correct `DATABASE_URL`

### "NATS connection failed"
1. Check NATS is running: `docker compose logs nats`
2. Verify `.env` files have correct `NATS_URL`

### "JWT keys not found"
JWT keys are auto-generated on first orchestrator startup. If you see this error, check that the `keys` directory is writable.

## 📝 Environment Variables

All `.env` files have been created with default values. You may need to update:

- **ALPACA_KEY_ID** and **ALPACA_SECRET_KEY** in `services/executor-svc/.env` (for real trading)
- **STRIPE_SECRET_KEY** in `services/orchestrator/.env` (for payments)

See `ENV_FILES_CONTENT.md` for all environment variables.

## 🎯 Next Steps

1. ✅ All services are configured
2. ✅ All dependencies are installed
3. ✅ All Prisma clients are generated
4. ✅ All `.env` files are created
5. 🚀 **Ready to start developing!**

Run `pnpm verify` anytime to check the setup status.



