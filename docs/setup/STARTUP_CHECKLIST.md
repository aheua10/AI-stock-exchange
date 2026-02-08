# Startup Checklist - Can I Start the Project?

## ✅ Short Answer

**Almost!** After creating the `.env` file, you'll need a few more steps, but you're very close.

## 📋 Complete Checklist

### Step 1: Create .env File ✅ (You're Here)

```bash
# Copy the template
copy env.template .env
```

**Good News:** Most values are already filled! You only need to fill in:
- **Stripe keys** (OPTIONAL - can leave empty for now)
- **Alpaca keys** (OPTIONAL - can leave empty for now)

Everything else (DATABASE_URL, REDIS_URL, NATS_URL, JWT paths) is already configured correctly!

### Step 2: Install Dependencies

```bash
pnpm install
```

This will:
- Install all packages
- Auto-generate Prisma clients (via postinstall script)

### Step 3: Start Docker Services

```bash
docker compose up -d
```

This starts:
- ✅ PostgreSQL on port 5433
- ✅ Redis on port 6379
- ✅ NATS on port 4222

**Verify they're running:**
```bash
docker compose ps
```

### Step 4: Build Shared Packages

```bash
pnpm build:packages
```

This builds:
- `@ai-stock-exchange/contracts`
- `@ai-stock-exchange/utils`

**Required before services can start!**

### Step 5: Run Database Migrations

```bash
# Orchestrator
cd services/orchestrator
pnpm prisma:migrate
cd ../..

# Strategy Service
cd services/strategy-svc
pnpm prisma:migrate
cd ../..

# Portfolio Service
cd services/portfolio-svc
pnpm prisma:migrate
cd ../..
```

### Step 6: Start Services! 🚀

```bash
# From root - starts all services
pnpm dev
```

Or individually:
```bash
cd services/orchestrator && pnpm dev
```

## 🎯 Quick Path (Automated)

Instead of doing all steps manually, use the setup script:

```bash
pnpm setup
```

This will:
- ✅ Check prerequisites
- ✅ Install dependencies
- ✅ Build packages
- ✅ Start Docker services
- ✅ Create .env file (if missing)
- ✅ Run migrations
- ✅ Seed test data

**Then just:**
```bash
pnpm dev
```

## ⚠️ What's Required vs Optional

### ✅ Required (Already in env.template)
- `DATABASE_URL` - ✅ Already set
- `REDIS_URL` - ✅ Already set
- `NATS_URL` - ✅ Already set
- `JWT_*` paths - ✅ Already set (keys auto-generate)

### ❌ Optional (Can Leave Empty)
- `STRIPE_*` - Leave empty, payment checks are stubbed
- `ALPACA_*` - Leave empty, uses mock data
- `OTEL_*` - Leave empty, tracing is optional

## 🚦 Status After Each Step

| Step | Status | Can Start? |
|------|--------|------------|
| Create .env | ✅ | ❌ No |
| Install deps | ✅ | ❌ No |
| Start Docker | ✅ | ❌ No |
| Build packages | ✅ | ❌ No |
| Run migrations | ✅ | ❌ No |
| **Start services** | ✅ | **✅ YES!** |

## 🎉 Once Running

You'll have:
- **Orchestrator API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/healthz

Test login:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "trader@example.com", "password": "trader123"}'
```

## 💡 Pro Tip

The fastest way to get started:

```bash
# 1. Create .env (most values already good!)
copy env.template .env

# 2. Run automated setup
pnpm setup

# 3. Start everything
pnpm dev
```

That's it! 🎊







