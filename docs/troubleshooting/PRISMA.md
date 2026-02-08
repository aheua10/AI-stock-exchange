# Prisma Setup and Troubleshooting

## Schema Location Fix

### Issue
Prisma CLI expects schema files at `prisma/schema.prisma` by default, but our services have them at `src/infra/prisma/schema.prisma`.

### Solution
Updated all Prisma commands in package.json to use the `--schema` flag pointing to the correct location.

### Updated Services

#### strategy-svc
- `prisma:generate`: Now uses `--schema=./src/infra/prisma/schema.prisma`
- `prisma:migrate`: Now uses `--schema=./src/infra/prisma/schema.prisma`

#### portfolio-svc
- `prisma:generate`: Now uses `--schema=./src/infra/prisma/schema.prisma`
- `prisma:migrate`: Now uses `--schema=./src/infra/prisma/schema.prisma`

#### orchestrator
- `prisma:generate`: Now uses `--schema=./src/infra/prisma/schema.prisma`
- `prisma:migrate`: Now uses `--schema=./src/infra/prisma/schema.prisma`
- `prisma:studio`: Now uses `--schema=./src/infra/prisma/schema.prisma`

## Usage

### From Root Directory

```bash
# Strategy service
cd services/strategy-svc
pnpm prisma:generate
cd ../..

# Portfolio service
cd services/portfolio-svc
pnpm prisma:generate
cd ../..

# Orchestrator (if needed)
cd services/orchestrator
pnpm prisma:generate
cd ../..
```

### Using pnpm filters (from root)

```bash
pnpm --filter @ai-stock-exchange/strategy-svc prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc prisma:generate
pnpm --filter @ai-stock-exchange/orchestrator prisma:generate
```

### All at once (from root)

```bash
pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate
```

## Invalid Schema Property Fix

### Issue
The `schema` property in the datasource block is not supported in Prisma.

### Solution
Removed the invalid `schema` property from all Prisma schema files:
- `services/strategy-svc/src/infra/prisma/schema.prisma`
- `services/portfolio-svc/src/infra/prisma/schema.prisma`
- `services/orchestrator/src/infra/prisma/schema.prisma`

**Note:** For schema separation in PostgreSQL, you can:
1. Use different DATABASE_URLs with schema in the connection string: `postgresql://user:pass@host:5432/db?schema=strategy`
2. Use different table prefixes (which you're already doing with `@@map`)
3. Use separate databases entirely

## Postinstall Script Fix

### Issue
The postinstall script was trying to run `prisma generate` on all packages recursively, including `packages/contracts` which doesn't have Prisma installed.

### Solution
Updated the postinstall script to only run on services that actually use Prisma:
- `services/orchestrator` ✅
- `services/strategy-svc` ✅
- `services/portfolio-svc` ✅

The `--if-present` flag ensures it won't fail if prisma command doesn't exist in a package.







