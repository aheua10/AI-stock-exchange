# Fix All Services - Step by Step Guide

## 🎯 Goal
Get all 5 services running in their own terminals without errors.

## 📋 Prerequisites

1. **Docker must be running:**
   ```bash
   docker compose up -d
   ```
   Check status: `docker compose ps`

2. **Dependencies installed:**
   ```bash
   pnpm install
   ```

## 🔧 Step-by-Step Fix

### Step 1: Build Shared Packages

```bash
pnpm build:packages
```

This builds `@ai-stock-exchange/contracts` and `@ai-stock-exchange/utils` which all services depend on.

**Expected:** No errors, packages built successfully.

---

### Step 2: Create .env Files

The .env files are in `.gitignore`, so you need to create them manually.

**Option A: Use the script (if it works):**
```bash
node scripts/create-env-files.js
```

**Option B: Create manually** - Copy from `ENV_FILES_CONTENT.md`:

1. **services/orchestrator/.env:**
   ```
   NODE_ENV=development
   LOG_LEVEL=info
   PORT=3000
   DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
   PGHOST=localhost
   PGPORT=5433
   PGUSER=trader
   PGPASSWORD=trader
   PGDATABASE=trader
   REDIS_URL=redis://localhost:6379
   NATS_URL=nats://localhost:4222
   NATS_USER=
   NATS_PASS=
   JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
   JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
   JWT_AUDIENCE=trading-app
   JWT_ISSUER=orchestrator
   JWT_EXPIRES_IN=12h
   STRIPE_SECRET_KEY=
   STRIPE_WEBHOOK_SECRET=
   STRIPE_PRICE_ID_PRO=
   ```

2. **services/strategy-svc/.env:**
   ```
   NODE_ENV=development
   LOG_LEVEL=info
   DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
   PGHOST=localhost
   PGPORT=5433
   PGUSER=trader
   PGPASSWORD=trader
   PGDATABASE=trader
   NATS_URL=nats://localhost:4222
   NATS_USER=
   NATS_PASS=
   ```

3. **services/portfolio-svc/.env:**
   ```
   NODE_ENV=development
   LOG_LEVEL=info
   DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
   PGHOST=localhost
   PGPORT=5433
   PGUSER=trader
   PGPASSWORD=trader
   PGDATABASE=trader
   NATS_URL=nats://localhost:4222
   NATS_USER=
   NATS_PASS=
   ```

4. **services/executor-svc/.env:**
   ```
   NODE_ENV=development
   LOG_LEVEL=info
   NATS_URL=nats://localhost:4222
   NATS_USER=
   NATS_PASS=
   ALPACA_KEY_ID=
   ALPACA_SECRET_KEY=
   ALPACA_BASE_URL=https://paper-api.alpaca.markets
   ```

5. **services/marketdata-svc/.env:**
   ```
   NODE_ENV=development
   LOG_LEVEL=info
   REDIS_URL=redis://localhost:6379
   NATS_URL=nats://localhost:4222
   NATS_USER=
   NATS_PASS=
   ```

---

### Step 3: Generate Prisma Clients

Only for services that use databases:

```bash
# All at once
pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate

# Or individually
cd services/orchestrator && pnpm prisma:generate && cd ../..
cd services/strategy-svc && pnpm prisma:generate && cd ../..
cd services/portfolio-svc && pnpm prisma:generate && cd ../..
```

**Expected:** Prisma clients generated successfully.

---

### Step 4: Run Database Migrations (if needed)

```bash
cd services/orchestrator && pnpm prisma:migrate && cd ../..
cd services/strategy-svc && pnpm prisma:migrate && cd ../..
cd services/portfolio-svc && pnpm prisma:migrate && cd ../..
```

**Note:** If migrations fail, the database might not be ready. Wait a few seconds and try again.

---

### Step 5: Check Services

Run the diagnostic:

```bash
pnpm check-services
```

This will tell you what's still missing.

---

### Step 6: Start Services

**Option A: Using VS Code Tasks (Recommended)**

1. Press `Ctrl+Shift+P`
2. Type: `Tasks: Run Task`
3. Select: `Stop: All Services` (to kill any existing processes)
4. Then select: `Start: All Services (Parallel)`

**Option B: Manual Terminals**

Open 5 terminals and run:

**Terminal 1 (Orchestrator):**
```bash
cd services/orchestrator && pnpm dev
```

**Terminal 2 (Strategy):**
```bash
cd services/strategy-svc && pnpm dev
```

**Terminal 3 (Executor):**
```bash
cd services/executor-svc && pnpm dev
```

**Terminal 4 (MarketData):**
```bash
cd services/marketdata-svc && pnpm dev
```

**Terminal 5 (Portfolio):**
```bash
cd services/portfolio-svc && pnpm dev
```

---

## ✅ Verification

### Orchestrator
- Should show: `🚀 Orchestrator service running on http://localhost:3000`
- Test: Open `http://localhost:3000/healthz` in browser (should return 200)

### Strategy Service
- Should show: `Strategy Service is listening on NATS`

### Executor Service
- Should show: `Executor Service is listening on NATS`

### MarketData Service
- Should show: `MarketData Service is listening on NATS`

### Portfolio Service
- Should show: `Portfolio Service is listening on NATS`

---

## 🐛 Common Errors & Fixes

### Error: "Cannot find module '@ai-stock-exchange/contracts'"
**Fix:** Run `pnpm build:packages`

### Error: "Prisma Client not generated"
**Fix:** Run `pnpm prisma:generate` in the service directory

### Error: "Environment variable not found"
**Fix:** Create `.env` file in the service directory

### Error: "NATS connection failed"
**Fix:** 
1. Check Docker: `docker compose ps nats`
2. If not running: `docker compose up -d nats`
3. Wait 5 seconds, then try again

### Error: "Database connection failed"
**Fix:**
1. Check Docker: `docker compose ps postgres`
2. If not running: `docker compose up -d postgres`
3. Wait 10 seconds for database to initialize
4. Try again

### Error: "Port 3000 already in use"
**Fix:**
```bash
pnpm stop:all
# Or manually:
Get-Process -Name node | Stop-Process -Force
```

### Error: "Redis connection failed"
**Fix:**
1. Check Docker: `docker compose ps redis`
2. If not running: `docker compose up -d redis`
3. Try again

---

## 🚀 Quick Start (All-in-One)

If you want to fix everything at once:

```bash
# 1. Build packages
pnpm build:packages

# 2. Create .env files (manual - see Step 2)

# 3. Generate Prisma clients
pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate

# 4. Start Docker
docker compose up -d

# 5. Wait 10 seconds for services to initialize

# 6. Start all services
# Use VS Code tasks or manual terminals
```

---

## 📝 Notes

- **.env files are gitignored** - You must create them manually
- **Docker must be running** - All services depend on Docker containers
- **Prisma clients must be generated** - After creating .env files
- **Packages must be built** - Before starting any service
- **Services can start in any order** - But Docker must be running first

---

## 🎉 Success!

When all services are running:
- Orchestrator: `http://localhost:3000`
- API Docs: `http://localhost:3000/docs`
- Health: `http://localhost:3000/healthz`
- All microservices: Listening on NATS

You're ready to develop! 🚀




