# Auto-Trading Platform Setup Script (PowerShell)
# This script automates the setup process

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting Auto-Trading Platform Setup..." -ForegroundColor Cyan

# Step 1: Check prerequisites
Write-Host "`n📋 Checking prerequisites..." -ForegroundColor Yellow

# Check Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 20 LTS" -ForegroundColor Red
    exit 1
}

# Check pnpm
try {
    $pnpmVersion = pnpm --version
    Write-Host "✅ pnpm: $pnpmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ pnpm not found. Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm@8.15.0
}

# Check Docker
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Docker not found. Please install Docker Desktop" -ForegroundColor Yellow
    Write-Host "   Infrastructure services will not start automatically" -ForegroundColor Yellow
}

# Step 2: Install dependencies
Write-Host "`n📦 Installing dependencies..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green

# Step 3: Build shared packages
Write-Host "`n🔨 Building shared packages..." -ForegroundColor Yellow
pnpm --filter @ai-stock-exchange/contracts build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build contracts package" -ForegroundColor Red
    exit 1
}

pnpm --filter @ai-stock-exchange/utils build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build utils package" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Packages built" -ForegroundColor Green

# Step 4: Start infrastructure
Write-Host "`n🐳 Starting infrastructure services..." -ForegroundColor Yellow
if (Get-Command docker -ErrorAction SilentlyContinue) {
    docker compose up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️  Failed to start Docker services. Continuing anyway..." -ForegroundColor Yellow
    } else {
        Write-Host "✅ Infrastructure services started" -ForegroundColor Green
        Write-Host "   Waiting for services to be ready..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    }
} else {
    Write-Host "⚠️  Docker not available. Skipping infrastructure startup" -ForegroundColor Yellow
}

# Step 5: Check/create .env file
Write-Host "`n⚙️  Checking environment configuration..." -ForegroundColor Yellow
$envPath = "services\orchestrator\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Yellow
    $envContent = @"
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
"@
    Set-Content -Path $envPath -Value $envContent
    Write-Host "✅ Created .env file at $envPath" -ForegroundColor Green
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# Step 6: Setup database
Write-Host "`n🗄️  Setting up databases..." -ForegroundColor Yellow

# Orchestrator
Write-Host "   Setting up orchestrator database..." -ForegroundColor Yellow
Push-Location "services\orchestrator"
pnpm prisma:generate
if ($LASTEXITCODE -eq 0) {
    pnpm prisma:migrate
    if ($LASTEXITCODE -eq 0) {
        pnpm prisma:seed
        Write-Host "   ✅ Orchestrator database ready" -ForegroundColor Green
    }
}
Pop-Location

# Strategy service
Write-Host "   Setting up strategy service database..." -ForegroundColor Yellow
Push-Location "services\strategy-svc"
if (Test-Path "prisma\schema.prisma") {
    pnpm prisma:generate
    if ($LASTEXITCODE -eq 0) {
        pnpm prisma:migrate
        Write-Host "   ✅ Strategy service database ready" -ForegroundColor Green
    }
}
Pop-Location

# Portfolio service
Write-Host "   Setting up portfolio service database..." -ForegroundColor Yellow
Push-Location "services\portfolio-svc"
if (Test-Path "src\infra\prisma\schema.prisma") {
    # Create prisma directory if needed
    if (-not (Test-Path "prisma")) {
        New-Item -ItemType Directory -Path "prisma" | Out-Null
    }
    Copy-Item "src\infra\prisma\schema.prisma" "prisma\schema.prisma" -Force
    pnpm prisma:generate
    if ($LASTEXITCODE -eq 0) {
        pnpm prisma:migrate
        Write-Host "   ✅ Portfolio service database ready" -ForegroundColor Green
    }
}
Pop-Location

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`n📝 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Start the orchestrator: cd services\orchestrator && pnpm dev" -ForegroundColor White
Write-Host "   2. Start other services in separate terminals:" -ForegroundColor White
Write-Host "      - cd services\strategy-svc && pnpm dev" -ForegroundColor Gray
Write-Host "      - cd services\executor-svc && pnpm dev" -ForegroundColor Gray
Write-Host "      - cd services\marketdata-svc && pnpm dev" -ForegroundColor Gray
Write-Host "      - cd services\portfolio-svc && pnpm dev" -ForegroundColor Gray
Write-Host "   3. Or start all services: pnpm dev (from root)" -ForegroundColor White
Write-Host "`n🌐 Once running:" -ForegroundColor Cyan
Write-Host "   - API: http://localhost:3000" -ForegroundColor White
Write-Host "   - Docs: http://localhost:3000/docs" -ForegroundColor White
Write-Host "   - Health: http://localhost:3000/healthz" -ForegroundColor White

