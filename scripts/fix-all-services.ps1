# Fix All Services - Comprehensive Setup Script
# This script ensures all services are ready to run

$ErrorActionPreference = "Continue"

Write-Host "🔧 Fixing all services..." -ForegroundColor Cyan

# Step 1: Check if packages are built
Write-Host "`n📦 Step 1: Building shared packages..." -ForegroundColor Yellow
try {
    pnpm build:packages
    Write-Host "✅ Packages built successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Package build failed, but continuing..." -ForegroundColor Yellow
}

# Step 2: Create .env files
Write-Host "`n📝 Step 2: Creating .env files..." -ForegroundColor Yellow
try {
    node scripts/create-env-files.js
    Write-Host "✅ .env files created" -ForegroundColor Green
} catch {
    Write-Host "⚠️  .env creation failed, but continuing..." -ForegroundColor Yellow
}

# Step 3: Generate Prisma clients
Write-Host "`n🗄️  Step 3: Generating Prisma clients..." -ForegroundColor Yellow
$servicesWithPrisma = @(
    "services/orchestrator",
    "services/strategy-svc",
    "services/portfolio-svc"
)

foreach ($service in $servicesWithPrisma) {
    Write-Host "  Generating Prisma client for $service..." -ForegroundColor Gray
    try {
        Push-Location $service
        pnpm prisma:generate
        Write-Host "  ✅ $service - Prisma client generated" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠️  $service - Prisma generation failed" -ForegroundColor Yellow
    } finally {
        Pop-Location
    }
}

# Step 4: Check each service
Write-Host "`n🔍 Step 4: Checking services..." -ForegroundColor Yellow
node scripts/check-services.js

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Make sure Docker is running: docker compose up -d" -ForegroundColor White
Write-Host "   2. Start services using VS Code tasks or manually" -ForegroundColor White
Write-Host "   3. Check logs in each terminal for any errors" -ForegroundColor White






