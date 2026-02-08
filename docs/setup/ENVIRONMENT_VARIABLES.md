# Environment Variables Setup Guide

## Quick Start

1. **Copy the template:**
   ```bash
   copy env.template .env
   ```

2. **Fill in optional values** (see below)

## What You Need to Fill In

### ✅ Already Configured (No Action Needed)
- Database connection (uses Docker on port 5433)
- Redis connection
- NATS connection
- JWT keys (auto-generated on first run)

### ⚠️ Optional - Fill In If Needed

#### 1. Stripe Payments (for paid plans)
If you want to enable payment processing:

1. Go to https://dashboard.stripe.com
2. Get your API keys:
   - **Secret Key**: `sk_test_...` (starts with `sk_test_` for testing)
   - **Webhook Secret**: `whsec_...` (from webhook configuration)
   - **Price ID**: `price_...` (from product pricing)

Update in `.env`:
```env
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_ACTUAL_SECRET
STRIPE_PRICE_ID_PRO=price_YOUR_ACTUAL_PRICE_ID
```

#### 2. Alpaca Broker API (for actual trading)
If you want to connect to Alpaca for real trading:

1. Go to https://app.alpaca.markets
2. Sign up for paper trading account (free)
3. Get your API keys from dashboard

Update in `.env`:
```env
ALPACA_KEY_ID=PK_YOUR_KEY_ID
ALPACA_SECRET_KEY=YOUR_SECRET_KEY
ALPACA_BASE_URL=https://paper-api.alpaca.markets
```

**Note:** For testing, you can leave these empty - the services will work with mock data.

## File Locations

- **Root `.env`**: `C:\Users\Shai's Beast\Desktop\AI-stock-exchange\.env`
- **Orchestrator `.env`**: `services/orchestrator/.env`

## Environment Variable Priority

1. Service-specific `.env` (e.g., `services/orchestrator/.env`)
2. Root `.env`
3. System environment variables
4. Defaults in code

## Security Notes

⚠️ **Never commit `.env` files to git!**
- `.env` is in `.gitignore`
- Use `.env.example` or `.env.template` for documentation

## Testing Without External Services

You can run the platform without filling in Stripe or Alpaca:
- ✅ Services will start and work
- ✅ Mock data will be returned for broker operations
- ✅ Payment checks will be stubbed (allows all operations)

Fill them in when you're ready to:
- Process real payments
- Execute real trades
- Connect to live market data

## Quick Reference

See [ENV_QUICK_REFERENCE.md](./ENV_QUICK_REFERENCE.md) for a complete list of all environment variables.







