# .env Files Content - Copy These

Since I can't create the files directly due to system restrictions, here's the exact content for each file. Just copy and paste into the respective `.env` files.

## services/orchestrator/.env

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

## services/strategy-svc/.env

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

## services/portfolio-svc/.env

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

## services/executor-svc/.env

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

## services/marketdata-svc/.env

```
NODE_ENV=development
LOG_LEVEL=info

REDIS_URL=redis://localhost:6379

NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
```

## Quick Create Command

Or run this Node.js script:
```bash
node scripts/create-env-files.js
```





