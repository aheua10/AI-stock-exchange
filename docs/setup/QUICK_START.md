# Quick Start Guide

## 🚀 One-Command Setup

Run this single command to set everything up:

```bash
pnpm setup
```

This will:
- ✅ Check and install prerequisites
- ✅ Install all dependencies
- ✅ Build shared packages
- ✅ Start Docker services (Postgres, Redis, NATS)
- ✅ Create environment files
- ✅ Setup databases and run migrations
- ✅ Seed test data

## 🎯 Start Services

After setup, start all services:

```bash
pnpm dev
```

Or start services individually in separate terminals:

```bash
# Terminal 1 - Orchestrator (Main API)
cd services/orchestrator && pnpm dev

# Terminal 2 - Strategy Service
cd services/strategy-svc && pnpm dev

# Terminal 3 - Executor Service
cd services/executor-svc && pnpm dev

# Terminal 4 - MarketData Service
cd services/marketdata-svc && pnpm dev

# Terminal 5 - Portfolio Service
cd services/portfolio-svc && pnpm dev
```

## 🌐 Access the API

Once the orchestrator is running:

- **API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/healthz

## 🔐 Test Login

Use the seeded test user:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "trader@example.com", "password": "trader123"}'
```

Or use the Swagger UI at `/docs` to test endpoints interactively.

## 📋 Available Scripts

- `pnpm setup` - Run automated setup
- `pnpm dev` - Start all services in development mode
- `pnpm build` - Build all services and packages
- `pnpm build:packages` - Build only shared packages
- `pnpm start:all` - Start all services in separate windows (Windows only)
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all code

## 🐛 Troubleshooting

### "Cannot find module '@ai-stock-exchange/contracts'"
```bash
pnpm build:packages
```

### "DATABASE_URL is required"
Create `.env` file in `services/orchestrator/` (see SETUP.md)

### "Port already in use"
Change `PORT` in `.env` or stop the conflicting service

### "Docker services not starting"
```bash
docker compose down
docker compose up -d
```

For more details, see [SETUP.md](./SETUP.md) or [MISSING_ITEMS.md](../reference/MISSING_ITEMS.md).







