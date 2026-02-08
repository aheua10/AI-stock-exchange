# Quick Stop All Services

## Method 1: Use the Script (Easiest)

Run this command in your terminal:

```bash
pnpm stop:all
```

Or directly:
```bash
powershell -ExecutionPolicy Bypass -File scripts/stop-all-services.ps1
```

## Method 2: Manual PowerShell Command

In any terminal, run:

```powershell
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

## Method 3: Use VS Code Task

1. Press `Ctrl+Shift+P`
2. Type: `Tasks: Run Task`
3. Select: `Stop: All Services`

## Method 4: Task Manager (Windows)

1. Press `Ctrl+Shift+Esc` to open Task Manager
2. Find all `Node.js` processes
3. Right-click → End Task

## Verify They're Stopped

Check if any Node processes are still running:

```powershell
Get-Process -Name node -ErrorAction SilentlyContinue
```

If this returns nothing, all processes are stopped.

## After Stopping

You can now:
- Start services again: `pnpm start:all` or use tasks
- Or manually start in terminals





