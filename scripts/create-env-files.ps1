# Create .env Files for All Services
# This script creates .env files for all services with proper configuration

$ErrorActionPreference = "Continue"

Write-Host "📝 Creating .env files for all services..." -ForegroundColor Cyan

# Orchestrator .env
$orchestratorEnv = @"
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
"@

# Strategy Service .env
$strategyEnv = @"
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
"@

# Portfolio Service .env
$portfolioEnv = @"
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
"@

# Executor Service .env
$executorEnv = @"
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
"@

# MarketData Service .env
$marketdataEnv = @"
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
"@

# Create directories if they don't exist
$services = @(
    "services/orchestrator",
    "services/strategy-svc",
    "services/portfolio-svc",
    "services/executor-svc",
    "services/marketdata-svc"
)

foreach ($service in $services) {
    if (-not (Test-Path $service)) {
        New-Item -ItemType Directory -Path $service -Force | Out-Null
    }
}

# Write .env files (only if they don't exist)
$envFiles = @(
    @{Path = "services/orchestrator/.env"; Content = $orchestratorEnv},
    @{Path = "services/strategy-svc/.env"; Content = $strategyEnv},
    @{Path = "services/portfolio-svc/.env"; Content = $portfolioEnv},
    @{Path = "services/executor-svc/.env"; Content = $executorEnv},
    @{Path = "services/marketdata-svc/.env"; Content = $marketdataEnv}
)

foreach ($file in $envFiles) {
    if (Test-Path $file.Path) {
        Write-Host "⚠️  $($file.Path) already exists - skipping" -ForegroundColor Yellow
    } else {
        $file.Content | Out-File -FilePath $file.Path -Encoding utf8 -NoNewline
        Write-Host "✅ Created $($file.Path)" -ForegroundColor Green
    }
}

Write-Host "`n✅ All .env files created!" -ForegroundColor Green
Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Regenerate Prisma clients: pnpm --filter './services/orchestrator' --filter './services/strategy-svc' --filter './services/portfolio-svc' exec prisma:generate" -ForegroundColor White
Write-Host "   2. Reinstall dependencies: pnpm install" -ForegroundColor White
Write-Host "   3. Start services: pnpm dev" -ForegroundColor White







