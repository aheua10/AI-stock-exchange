#!/bin/bash
# Create .env Files for All Services
# This script creates .env files for all services with proper configuration

set -e

echo "📝 Creating .env files for all services..."

# Orchestrator .env
cat > services/orchestrator/.env << 'EOF'
# ============================================
# Orchestrator Service - Environment Variables
# ============================================

NODE_ENV=development
LOG_LEVEL=info
PORT=3000

# ============================================
# Database Configuration
# ============================================
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# ============================================
# Redis Configuration
# ============================================
REDIS_URL=redis://localhost:6379

# ============================================
# NATS Configuration
# ============================================
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

# ============================================
# JWT Configuration
# ============================================
# Keys auto-generated on first run if missing
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# ============================================
# Stripe (Optional - for payments)
# ============================================
# Get from: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=

# ============================================
# OpenTelemetry (Optional)
# ============================================
# OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
# OTEL_SERVICE_NAME=orchestrator
EOF

# Strategy Service .env
cat > services/strategy-svc/.env << 'EOF'
# ============================================
# Strategy Service - Environment Variables
# ============================================

NODE_ENV=development
LOG_LEVEL=info

# ============================================
# Database Configuration
# ============================================
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# ============================================
# NATS Configuration
# ============================================
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
EOF

# Portfolio Service .env
cat > services/portfolio-svc/.env << 'EOF'
# ============================================
# Portfolio Service - Environment Variables
# ============================================

NODE_ENV=development
LOG_LEVEL=info

# ============================================
# Database Configuration
# ============================================
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGHOST=localhost
PGPORT=5433
PGUSER=trader
PGPASSWORD=trader
PGDATABASE=trader

# ============================================
# NATS Configuration
# ============================================
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=
EOF

# Executor Service .env
cat > services/executor-svc/.env << 'EOF'
# ============================================
# Executor Service - Environment Variables
# ============================================

NODE_ENV=development
LOG_LEVEL=info

# ============================================
# NATS Configuration
# ============================================
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

# ============================================
# Broker API Configuration - Alpaca (Optional)
# ============================================
# Get these from: https://app.alpaca.markets/paper/dashboard/overview
# For paper trading (testing - recommended):
ALPACA_KEY_ID=
ALPACA_SECRET_KEY=
ALPACA_BASE_URL=https://paper-api.alpaca.markets

# For live trading (production - use with extreme caution):
# ALPACA_BASE_URL=https://api.alpaca.markets
EOF

# MarketData Service .env
cat > services/marketdata-svc/.env << 'EOF'
# ============================================
# MarketData Service - Environment Variables
# ============================================

NODE_ENV=development
LOG_LEVEL=info

# ============================================
# Redis Configuration
# ============================================
REDIS_URL=redis://localhost:6379

# ============================================
# NATS Configuration
# ============================================
NATS_URL=nats://localhost:4222
NATS_USER=
NATS_PASS=

# ============================================
# Market Data Provider (Optional)
# ============================================
# Add your market data provider API keys here when ready
# MARKET_DATA_PROVIDER=alpaca
# MARKET_DATA_API_KEY=
EOF

echo "✅ All .env files created!"
echo ""
echo "📋 Next steps:"
echo "   1. Regenerate Prisma clients: pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate"
echo "   2. Reinstall dependencies: pnpm install"
echo "   3. Start services: pnpm dev"







