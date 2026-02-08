# Service-by-Service Fix Guide

This guide helps you fix each service individually. Run the diagnostic first:

```bash
pnpm check-services
```

## 🔍 Diagnostic First

Before fixing, check what's wrong:

```bash
pnpm check-services
```

This will tell you:
- Which .env files are missing
- Which Prisma clients need generation
- Which services have missing dependencies

## 🛠️ Quick Fix All

Run this to fix everything at once:

```bash
pnpm fix-all
```

This will:
1. Build shared packages
2. Create all .env files
3. Generate all Prisma clients
4. Check all services

## 📦 Service-by-Service Fixes

### 1. Orchestrator Service

**Location:** `services/orchestrator`

**Common Issues:**
- Missing .env file
- Prisma client not generated
- Missing JWT keys
- Database not connected

**Fix Steps:**

```bash
# 1. Create .env file
cd services/orchestrator
# Copy from ENV_FILES_CONTENT.md or run: pnpm create-env

# 2. Generate Prisma client
pnpm prisma:generate

# 3. Run migrations (if needed)
pnpm prisma:migrate

# 4. Test startup
pnpm dev
```

**Expected Output:**
```
🚀 Orchestrator service running on http://localhost:3000
📚 API Documentation available at http://localhost:3000/docs
🏥 Health check available at http://localhost:3000/healthz
```

**If it fails:**
- Check Docker is running: `docker compose ps`
- Check database connection: `docker compose logs postgres`
- Check NATS connection: `docker compose logs nats`
- Check Redis connection: `docker compose logs redis`

---

### 2. Strategy Service

**Location:** `services/strategy-svc`

**Common Issues:**
- Missing .env file
- Prisma client not generated
- NATS connection failed

**Fix Steps:**

```bash
# 1. Create .env file
cd services/strategy-svc
# Copy from ENV_FILES_CONTENT.md

# 2. Generate Prisma client
pnpm prisma:generate

# 3. Test startup
pnpm dev
```

**Expected Output:**
```
Strategy Service is listening on NATS
```

**If it fails:**
- Check NATS is running: `docker compose ps nats`
- Check NATS logs: `docker compose logs nats`
- Verify NATS_URL in .env: `nats://localhost:4222`

---

### 3. Executor Service

**Location:** `services/executor-svc`

**Common Issues:**
- Missing .env file
- NATS connection failed
- Broker adapter not configured

**Fix Steps:**

```bash
# 1. Create .env file
cd services/executor-svc
# Copy from ENV_FILES_CONTENT.md

# 2. Test startup
pnpm dev
```

**Expected Output:**
```
Executor Service is listening on NATS
```

**If it fails:**
- Check NATS is running
- Alpaca keys are optional (service works without them)

---

### 4. MarketData Service

**Location:** `services/marketdata-svc`

**Common Issues:**
- Missing .env file
- Redis connection failed
- NATS connection failed

**Fix Steps:**

```bash
# 1. Create .env file
cd services/marketdata-svc
# Copy from ENV_FILES_CONTENT.md

# 2. Test startup
pnpm dev
```

**Expected Output:**
```
MarketData Service is listening on NATS
```

**If it fails:**
- Check Redis is running: `docker compose ps redis`
- Check Redis logs: `docker compose logs redis`
- Verify REDIS_URL in .env: `redis://localhost:6379`

---

### 5. Portfolio Service

**Location:** `services/portfolio-svc`

**Common Issues:**
- Missing .env file
- Prisma client not generated
- NATS connection failed

**Fix Steps:**

```bash
# 1. Create .env file
cd services/portfolio-svc
# Copy from ENV_FILES_CONTENT.md

# 2. Generate Prisma client
pnpm prisma:generate

# 3. Test startup
pnpm dev
```

**Expected Output:**
```
Portfolio Service is listening on NATS
```

**If it fails:**
- Check database connection
- Check NATS connection

---

## 🔧 Common Fixes for All Services

### Missing .env File

**Solution:** Create the file manually or run:
```bash
pnpm create-env
```

Or copy from `ENV_FILES_CONTENT.md`

### Prisma Client Not Generated

**Solution:**
```bash
# For all services with Prisma
pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate

# Or individually
cd services/orchestrator && pnpm prisma:generate
cd services/strategy-svc && pnpm prisma:generate
cd services/portfolio-svc && pnpm prisma:generate
```

### Missing Dependencies

**Solution:**
```bash
pnpm install
```

### Packages Not Built

**Solution:**
```bash
pnpm build:packages
```

### Docker Services Not Running

**Solution:**
```bash
# Start all infrastructure
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

### Port Already in Use

**Solution:**
```bash
# Stop all Node processes
pnpm stop:all

# Or manually
Get-Process -Name node | Stop-Process -Force
```

---

## 🐛 Error Messages and Solutions

### "Cannot find module '@ai-stock-exchange/contracts'"
**Fix:** Run `pnpm build:packages`

### "Cannot find module '@ai-stock-exchange/utils'"
**Fix:** Run `pnpm build:packages`

### "Prisma Client not generated"
**Fix:** Run `pnpm prisma:generate` in the service directory

### "Environment variable not found"
**Fix:** Create `.env` file in the service directory

### "NATS connection failed"
**Fix:** 
1. Check Docker: `docker compose ps nats`
2. Check NATS_URL in .env: `nats://localhost:4222`
3. Restart NATS: `docker compose restart nats`

### "Database connection failed"
**Fix:**
1. Check Docker: `docker compose ps postgres`
2. Check DATABASE_URL in .env
3. Check database is ready: `docker compose logs postgres`
4. Run migrations: `pnpm prisma:migrate`

### "Redis connection failed"
**Fix:**
1. Check Docker: `docker compose ps redis`
2. Check REDIS_URL in .env: `redis://localhost:6379`
3. Restart Redis: `docker compose restart redis`

---

## ✅ Verification Checklist

After fixing, verify each service:

- [ ] Orchestrator: `http://localhost:3000/healthz` returns 200
- [ ] Strategy: Logs show "listening on NATS"
- [ ] Executor: Logs show "listening on NATS"
- [ ] MarketData: Logs show "listening on NATS"
- [ ] Portfolio: Logs show "listening on NATS"

All services should start without errors!






