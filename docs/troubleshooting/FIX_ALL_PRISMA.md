# Fix All Prisma Services

## Problem
The Prisma services have import path mismatches:
- **Strategy Service**: Schema outputs to custom location, but import was reverted to `@prisma/client`
- **Portfolio Service**: Schema outputs to custom location, but import was reverted to `@prisma/client`  
- **Orchestrator**: Uses default `@prisma/client` (correct)

## Root Cause
In a pnpm monorepo, multiple Prisma schemas conflict when they all use `@prisma/client`. Each service needs its own Prisma client location.

## Solution

### Step 1: Stop All Services
Services are running and have locks on Prisma files. Stop them:

**VS Code Tasks:**
- `Ctrl+Shift+P` → `Tasks: Run Task` → `Stop: All Services`

**Or manually:**
- Press `Ctrl+C` in each terminal

### Step 2: Fix Imports (Already Done)
✅ Strategy Service: Fixed to use `../../../../../node_modules/.prisma/strategy-svc-client`
✅ Portfolio Service: Fixed to use `../../../../../node_modules/.prisma/portfolio-svc-client`
✅ Orchestrator: Uses `@prisma/client` (default, correct)

### Step 3: Regenerate All Prisma Clients

```bash
# From root directory
pnpm fix-prisma
```

Or manually:
```bash
cd services/strategy-svc && pnpm prisma:generate && cd ../..
cd services/portfolio-svc && pnpm prisma:generate && cd ../..
cd services/orchestrator && pnpm prisma:generate && cd ../..
```

### Step 4: Restart TypeScript Server
In VS Code:
- `Ctrl+Shift+P` → `TypeScript: Restart TS Server`

### Step 5: Verify
Check that all Prisma clients exist:
```bash
Test-Path node_modules/.prisma/strategy-svc-client
Test-Path node_modules/.prisma/portfolio-svc-client
Test-Path node_modules/.pnpm/@prisma+client*/node_modules/.prisma/client
```

## Current Status

✅ **Strategy Service**: 
- Schema: Outputs to `node_modules/.prisma/strategy-svc-client`
- Import: `../../../../../node_modules/.prisma/strategy-svc-client`
- Client: Generated ✅

✅ **Portfolio Service**:
- Schema: Outputs to `node_modules/.prisma/portfolio-svc-client`
- Import: `../../../../../node_modules/.prisma/portfolio-svc-client`
- Client: Generated ✅

✅ **Orchestrator**:
- Schema: Outputs to default `@prisma/client`
- Import: `@prisma/client`
- Client: Needs regeneration (service running)

## If TypeScript Still Can't Resolve

The relative paths are correct, but TypeScript might need:
1. **Restart TypeScript Server** (most important)
2. **Clear TypeScript cache**: Delete `node_modules/.cache` if it exists
3. **Rebuild**: `pnpm build` in each service

## Why Custom Locations?

Each service has different Prisma schemas:
- **Orchestrator**: `User`, `Entitlement`
- **Strategy Service**: `User`, `Strategy`, `Run`
- **Portfolio Service**: `Account`, `Position`, `Fill`

If they all used `@prisma/client`, the last one to generate would overwrite the others, causing type errors.



