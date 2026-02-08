# Create .env Files Now - Copy & Paste

Since .env files are gitignored, create them manually. Here's the exact content for each:

## 1. services/orchestrator/.env

Create this file and paste:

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

---

## 2. services/strategy-svc/.env

Create this file and paste:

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

---

## 3. services/portfolio-svc/.env

Create this file and paste:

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

---

## 4. services/executor-svc/.env

Create this file and paste:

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

---

## 5. services/marketdata-svc/.env

Create this file and paste:

```
NODE_ENV=development
LOG_LEVEL=info

REDIS_URL=redis://localhost:6379

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
```

---

## Quick Steps:

1. Open each service directory
2. Create a new file named `.env` (no extension)
3. Copy and paste the content above
4. Save the file

Then run:
```bash
pnpm build:packages
pnpm --filter @ai-stock-exchange/orchestrator exec prisma:generate
pnpm --filter @ai-stock-exchange/strategy-svc exec prisma:generate
pnpm --filter @ai-stock-exchange/portfolio-svc exec prisma:generate
```

Then start services!




