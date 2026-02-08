# Quick Fix - Run These Commands

Since there's a PowerShell parsing issue, run these commands manually in your terminal:

## Step 1: Build Packages

```bash
pnpm --filter @ai-stock-exchange/contracts build
pnpm --filter @ai-stock-exchange/utils build
```

Or use the script:
```bash
pnpm build:packages
```

## Step 2: Generate Prisma Clients

```bash
pnpm --filter @ai-stock-exchange/orchestrator exec prisma:generate
pnpm --filter @ai-stock-exchange/strategy-svc exec prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc exec prisma:generate
```

## Step 3: Create .env Files

The .env files are gitignored, so you need to create them manually. 

**Copy the content from `ENV_FILES_CONTENT.md` into these files:**

1. `services/orchestrator/.env`
2. `services/strategy-svc/.env`
3. `services/portfolio-svc/.env`
4. `services/executor-svc/.env`
5. `services/marketdata-svc/.env`

## Step 4: Start Docker (if not running)

```bash
docker compose up -d
```

Wait 10 seconds for services to initialize.

## Step 5: Start Services

**Option A: VS Code Tasks**
1. `Ctrl+Shift+P` → `Tasks: Run Task`
2. `Stop: All Services` (to kill existing)
3. `Start: All Services (Parallel)`

**Option B: Manual Terminals**

Open 5 terminals:

**Terminal 1:**
```bash
cd services/orchestrator && pnpm dev
```

**Terminal 2:**
```bash
cd services/strategy-svc && pnpm dev
```

**Terminal 3:**
```bash
cd services/executor-svc && pnpm dev
```

**Terminal 4:**
```bash
cd services/marketdata-svc && pnpm dev
```

**Terminal 5:**
```bash
cd services/portfolio-svc && pnpm dev
```

## ✅ Verification

- Orchestrator: http://localhost:3000/healthz (should return 200)
- All microservices: Should show "listening on NATS" in logs

## 🐛 If Something Fails

1. **"Cannot find module '@ai-stock-exchange/contracts'"**
   → Run `pnpm build:packages`

2. **"Prisma Client not generated"**
   → Run the Prisma generate commands above

3. **"Environment variable not found"**
   → Create the .env files (see Step 3)

4. **"NATS connection failed"**
   → Check Docker: `docker compose ps nats`
   → If not running: `docker compose up -d nats`

5. **"Port already in use"**
   → Kill Node processes: `Get-Process -Name node | Stop-Process -Force`

---

## 🚀 All-in-One Batch File

I've created `fix-all.bat` - you can try running it:
```bash
fix-all.bat
```

But the .env files still need to be created manually (they're gitignored).




