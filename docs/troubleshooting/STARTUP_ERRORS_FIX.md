# Startup Errors Fix Guide

## Issues Found

1. **Prisma Clients Not Generated** - Models don't exist on PrismaService
2. **Missing DATABASE_URL** - Portfolio service can't find environment variable
3. **Missing zod** - Orchestrator can't find zod module (should be fixed after reinstall)
4. **Dependency Injection** - Executor service broker adapter injection issue

## Quick Fix Steps

### Step 1: Regenerate Prisma Clients

```bash
# From root directory
pnpm --filter @ai-stock-exchange/orchestrator prisma:generate
pnpm --filter @ai-stock-exchange/strategy-svc prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc prisma:generate
```

Or individually:
```bash
cd services/orchestrator && pnpm prisma:generate && cd ../..
cd services/strategy-svc && pnpm prisma:generate && cd ../..
cd services/portfolio-svc && pnpm prisma:generate && cd ../..
```

### Step 2: Create .env Files for Services

Each service that uses Prisma needs DATABASE_URL. Create `.env` files:

**services/portfolio-svc/.env:**
```env
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
NATS_URL=nats://localhost:4222
```

**services/strategy-svc/.env:**
```env
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
NATS_URL=nats://localhost:4222
```

**services/orchestrator/.env:**
```env
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
REDIS_URL=redis://localhost:6379
NATS_URL=nats://localhost:4222
```

Or use root `.env` - NestJS ConfigModule will read it.

### Step 3: Reinstall Dependencies (for zod issue)

```bash
pnpm install
```

This will ensure zod is properly installed in orchestrator.

### Step 4: Verify Prisma Clients Generated

Check that these files exist:
- `node_modules/.pnpm/@prisma+client@*/node_modules/@prisma/client/index.d.ts`
- Should contain model definitions like `user`, `strategy`, `account`, etc.

## Detailed Error Explanations

### Error: "Property 'strategy' does not exist on type 'PrismaService'"

**Cause:** Prisma client not generated or generated incorrectly.

**Fix:** Run `pnpm prisma:generate` in the service directory.

### Error: "Environment variable not found: DATABASE_URL"

**Cause:** Service can't find DATABASE_URL in environment.

**Fix:** Create `.env` file in service directory or root directory.

### Error: "Cannot find module 'zod'"

**Cause:** zod not installed in orchestrator (should be in package.json).

**Fix:** Run `pnpm install` to reinstall dependencies.

### Error: "Nest can't resolve dependencies of OrdersService"

**Cause:** BrokerAdapter token not properly provided.

**Fix:** Already fixed in code - ensure BROKER_ADAPTER_TOKEN is exported and used correctly.

## After Fixes

Once all fixes are applied:

```bash
# Regenerate all Prisma clients
pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate

# Reinstall dependencies
pnpm install

# Start services
pnpm dev
```

All services should start successfully!







