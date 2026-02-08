#!/bin/bash
# Auto-Trading Platform Setup Script (Bash)
# This script automates the setup process

set -e

echo "🚀 Starting Auto-Trading Platform Setup..."

# Step 1: Check prerequisites
echo ""
echo "📋 Checking prerequisites..."

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js 20 LTS"
    exit 1
fi

# Check pnpm
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm --version)
    echo "✅ pnpm: $PNPM_VERSION"
else
    echo "❌ pnpm not found. Installing pnpm..."
    npm install -g pnpm@8.15.0
fi

# Check Docker
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo "✅ Docker: $DOCKER_VERSION"
else
    echo "⚠️  Docker not found. Please install Docker"
    echo "   Infrastructure services will not start automatically"
fi

# Step 2: Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install
echo "✅ Dependencies installed"

# Step 3: Build shared packages
echo ""
echo "🔨 Building shared packages..."
pnpm --filter @ai-stock-exchange/contracts build
pnpm --filter @ai-stock-exchange/utils build
echo "✅ Packages built"

# Step 4: Start infrastructure
echo ""
echo "🐳 Starting infrastructure services..."
if command -v docker &> /dev/null; then
    docker compose up -d
    echo "✅ Infrastructure services started"
    echo "   Waiting for services to be ready..."
    sleep 5
else
    echo "⚠️  Docker not available. Skipping infrastructure startup"
fi

# Step 5: Check/create .env file
echo ""
echo "⚙️  Checking environment configuration..."
ENV_PATH="services/orchestrator/.env"
if [ ! -f "$ENV_PATH" ]; then
    echo "📝 Creating .env file..."
    cat > "$ENV_PATH" << EOF
NODE_ENV=development
LOG_LEVEL=info
PORT=3000

# Database
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=orchestrator

# Redis
REDIS_URL=redis://localhost:6379

# NATS
NATS_URL=nats://localhost:4222

# JWT (keys will be auto-generated)
JWT_PUBLIC_KEY_PATH=./keys/jwt.pub
JWT_PRIVATE_KEY_PATH=./keys/jwt.pem
JWT_AUDIENCE=trading-app
JWT_ISSUER=orchestrator
JWT_EXPIRES_IN=12h

# Stripe (optional)
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_PRO=
EOF
    echo "✅ Created .env file at $ENV_PATH"
else
    echo "✅ .env file already exists"
fi

# Step 6: Setup database
echo ""
echo "🗄️  Setting up databases..."

# Orchestrator
echo "   Setting up orchestrator database..."
cd services/orchestrator
pnpm prisma:generate && pnpm prisma:migrate && pnpm prisma:seed
echo "   ✅ Orchestrator database ready"
cd ../..

# Strategy service
echo "   Setting up strategy service database..."
if [ -f "services/strategy-svc/src/infra/prisma/schema.prisma" ]; then
    cd services/strategy-svc
    if [ ! -d "prisma" ]; then
        mkdir -p prisma
    fi
    cp src/infra/prisma/schema.prisma prisma/schema.prisma
    pnpm prisma:generate && pnpm prisma:migrate
    echo "   ✅ Strategy service database ready"
    cd ../..
fi

# Portfolio service
echo "   Setting up portfolio service database..."
if [ -f "services/portfolio-svc/src/infra/prisma/schema.prisma" ]; then
    cd services/portfolio-svc
    if [ ! -d "prisma" ]; then
        mkdir -p prisma
    fi
    cp src/infra/prisma/schema.prisma prisma/schema.prisma
    pnpm prisma:generate && pnpm prisma:migrate
    echo "   ✅ Portfolio service database ready"
    cd ../..
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Start the orchestrator: cd services/orchestrator && pnpm dev"
echo "   2. Start other services in separate terminals:"
echo "      - cd services/strategy-svc && pnpm dev"
echo "      - cd services/executor-svc && pnpm dev"
echo "      - cd services/marketdata-svc && pnpm dev"
echo "      - cd services/portfolio-svc && pnpm dev"
echo "   3. Or start all services: pnpm dev (from root)"
echo ""
echo "🌐 Once running:"
echo "   - API: http://localhost:3000"
echo "   - Docs: http://localhost:3000/docs"
echo "   - Health: http://localhost:3000/healthz"

