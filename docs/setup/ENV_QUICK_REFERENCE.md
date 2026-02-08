# Environment Variables Quick Reference

## ✅ Ready to Use (No Changes Needed)

These are already configured and will work immediately:

```env
# Database - Docker PostgreSQL on port 5433
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public

# Redis - Docker Redis
REDIS_URL=redis://localhost:6379

# NATS - Docker NATS
NATS_URL=nats://localhost:4222

# JWT - Auto-generated on first run
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
```

## ⚠️ Optional - Fill When Ready

### Stripe (Payment Processing)
**Get from:** https://dashboard.stripe.com → Developers → API keys

```env
STRIPE_SECRET_KEY=sk_test_...        # Secret key (starts with sk_test_)
STRIPE_WEBHOOK_SECRET=whsec_...     # Webhook secret (starts with whsec_)
STRIPE_PRICE_ID_PRO=price_...       # Price ID from products
```

**Status:** Can leave empty - payment checks are stubbed

### Alpaca (Broker API)
**Get from:** https://app.alpaca.markets → Paper Trading → API Keys

```env
ALPACA_KEY_ID=PK...                 # Your API key ID
ALPACA_SECRET_KEY=...                # Your secret key
ALPACA_BASE_URL=https://paper-api.alpaca.markets  # Keep for testing
```

**Status:** Can leave empty - uses mock data

## 📝 What Each Variable Does

| Variable | Purpose | Required? | Default/Example |
|----------|---------|-----------|----------------|
| `DATABASE_URL` | PostgreSQL connection | ✅ Yes | `postgresql://trader:trader@localhost:5433/trader` |
| `REDIS_URL` | Redis cache connection | ✅ Yes | `redis://localhost:6379` |
| `NATS_URL` | NATS message broker | ✅ Yes | `nats://localhost:4222` |
| `JWT_*` | Authentication keys | ✅ Auto-generated | Paths in `./keys/` |
| `STRIPE_*` | Payment processing | ❌ Optional | Leave empty for testing |
| `ALPACA_*` | Broker API | ❌ Optional | Leave empty for mock data |

## 🚀 Getting Started

1. **Copy template:**
   ```bash
   copy env.template .env
   ```

2. **Start Docker:**
   ```bash
   docker compose up -d
   ```

3. **Start services:**
   ```bash
   pnpm dev
   ```

That's it! The platform will work with the default values. Add Stripe/Alpaca keys later when you're ready for real payments/trading.







