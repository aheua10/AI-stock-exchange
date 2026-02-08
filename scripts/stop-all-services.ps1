# Stop All Services Script
# Kills all Node.js processes

Write-Host "🛑 Stopping all Node.js processes..." -ForegroundColor Yellow

$processes = Get-Process -Name node -ErrorAction SilentlyContinue

if ($processes) {
    $count = $processes.Count
    Write-Host "Found $count Node.js process(es)" -ForegroundColor Cyan
    
    foreach ($proc in $processes) {
        try {
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            Write-Host "  ✅ Stopped process $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️  Could not stop process $($proc.Id)" -ForegroundColor Yellow
        }
    }
    
    Write-Host "`n✅ All Node.js processes stopped" -ForegroundColor Green
} else {
    Write-Host "No Node.js processes found" -ForegroundColor Gray
}

# Also check for pnpm processes
$pnpmProcesses = Get-Process -Name pnpm -ErrorAction SilentlyContinue
if ($pnpmProcesses) {
    Write-Host "`nFound $($pnpmProcesses.Count) pnpm process(es)" -ForegroundColor Cyan
    foreach ($proc in $pnpmProcesses) {
        try {
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            Write-Host "  ✅ Stopped pnpm process $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️  Could not stop pnpm process $($proc.Id)" -ForegroundColor Yellow
        }
    }
}

Write-Host "`n💡 You can now start services again" -ForegroundColor Cyan







