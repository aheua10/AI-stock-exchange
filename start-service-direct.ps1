# Direct service startup script (bypasses VS Code debug environment)
param(
    [Parameter(Mandatory=$true)]
    [string]$ServiceName
)

$servicePath = "services\$ServiceName"
if (-not (Test-Path $servicePath)) {
    Write-Host "Error: Service path not found: $servicePath" -ForegroundColor Red
    exit 1
}

Set-Location $servicePath
Write-Host "Starting $ServiceName..." -ForegroundColor Cyan
pnpm dev





