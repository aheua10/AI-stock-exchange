# Start All Services Script (PowerShell)
# This script starts all services in separate PowerShell windows

$ErrorActionPreference = "Continue"

Write-Host "🚀 Starting all services in separate terminal windows..." -ForegroundColor Cyan
Write-Host ""

# Check if services are built
if (-not (Test-Path "packages\contracts\dist")) {
    Write-Host "⚠️  Packages not built. Building now..." -ForegroundColor Yellow
    pnpm --filter @ai-stock-exchange/contracts build
    pnpm --filter @ai-stock-exchange/utils build
    Write-Host ""
}

# Get the current directory (project root)
$rootDir = $PWD.Path

# Start services in new windows
$services = @(
    @{
        Name = "Orchestrator"
        Path = "services\orchestrator"
        Port = 3000
        Color = "Cyan"
        Description = "Main API Gateway - HTTP Server"
    },
    @{
        Name = "Strategy Service"
        Path = "services\strategy-svc"
        Port = ""
        Color = "Green"
        Description = "Strategy Management - NATS Microservice"
    },
    @{
        Name = "Executor Service"
        Path = "services\executor-svc"
        Port = ""
        Color = "Yellow"
        Description = "Order Execution - NATS Microservice"
    },
    @{
        Name = "MarketData Service"
        Path = "services\marketdata-svc"
        Port = ""
        Color = "Magenta"
        Description = "Market Data Provider - NATS Microservice"
    },
    @{
        Name = "Portfolio Service"
        Path = "services\portfolio-svc"
        Port = ""
        Color = "Blue"
        Description = "Portfolio Tracking - NATS Microservice"
    }
)

$windowTitle = "AI Stock Exchange - {0}"

foreach ($service in $services) {
    Write-Host "Starting $($service.Name)..." -ForegroundColor $service.Color
    
    $servicePath = Join-Path $rootDir $service.Path
    $title = $windowTitle -f $service.Name
    
    # Create a PowerShell command that:
    # 1. Changes to the service directory
    # 2. Sets window title
    # 3. Shows service info
    # 4. Runs the dev command
    $command = @"
`$Host.UI.RawUI.WindowTitle = '$title'
cd '$servicePath'
Write-Host ''
Write-Host '═══════════════════════════════════════════════════════════' -ForegroundColor $($service.Color)
Write-Host '  🚀 $($service.Name)' -ForegroundColor $($service.Color)
Write-Host '  $($service.Description)' -ForegroundColor Gray
Write-Host '═══════════════════════════════════════════════════════════' -ForegroundColor $($service.Color)
Write-Host ''
if (Test-Path '.env') {
    Write-Host '✅ .env file found' -ForegroundColor Green
} else {
    Write-Host '⚠️  .env file not found' -ForegroundColor Yellow
}
Write-Host ''
Write-Host 'Starting service...' -ForegroundColor Gray
Write-Host ''
pnpm dev
"@
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $command
    Start-Sleep -Seconds 1
}

Write-Host ""
Write-Host "✅ All services started in separate terminal windows!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Service Endpoints:" -ForegroundColor Cyan
Write-Host "   • Orchestrator API:    http://localhost:3000" -ForegroundColor White
Write-Host "   • Swagger Documentation: http://localhost:3000/docs" -ForegroundColor White
Write-Host "   • Health Check:         http://localhost:3000/healthz" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "   • Each service runs in its own terminal window" -ForegroundColor Gray
Write-Host "   • Close a terminal window to stop that service" -ForegroundColor Gray
Write-Host "   • Watch the logs in each terminal for service status" -ForegroundColor Gray
Write-Host "   • Press Ctrl+C in a terminal to stop that service gracefully" -ForegroundColor Gray
Write-Host ""

