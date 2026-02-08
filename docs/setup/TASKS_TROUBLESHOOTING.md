# Tasks Troubleshooting Guide

## Issue: Tasks Open Terminal But Don't Run Commands

### Solution 1: Stop All Services First

If it says "services are already running", stop them first:

1. `Ctrl+Shift+P` → `Tasks: Run Task`
2. Select **"Stop: All Services"**
3. Wait a few seconds
4. Then run **"Start: All Services"** again

### Solution 2: Run Individual Tasks

Instead of "Start: All Services", try running each service individually:

1. `Ctrl+Shift+P` → `Tasks: Run Task`
2. Run each one:
   - `Start: Orchestrator`
   - `Start: Strategy Service`
   - `Start: Executor Service`
   - `Start: MarketData Service`
   - `Start: Portfolio Service`

### Solution 3: Manual Terminal Method

If tasks still don't work, use manual terminals:

1. Open terminal: `` Ctrl+` ``
2. Click **+** to create 5 terminals
3. In each terminal, run:

**Terminal 1:**
```bash
cd services/orchestrator
pnpm dev
```

**Terminal 2:**
```bash
cd services/strategy-svc
pnpm dev
```

**Terminal 3:**
```bash
cd services/executor-svc
pnpm dev
```

**Terminal 4:**
```bash
cd services/marketdata-svc
pnpm dev
```

**Terminal 5:**
```bash
cd services/portfolio-svc
pnpm dev
```

## Issue: "Services Already Running"

### Kill All Node Processes

**PowerShell:**
```powershell
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

**Or use the task:**
- `Ctrl+Shift+P` → `Tasks: Run Task` → `Stop: All Services`

### Check What's Running

```bash
# PowerShell
Get-Process -Name node

# Or check ports
netstat -ano | findstr :3000
```

## Issue: Task Doesn't Execute Command

### Reload Window

1. `Ctrl+Shift+P`
2. Type: `Developer: Reload Window`
3. Try the task again

### Check Task Configuration

Make sure `.vscode/tasks.json` exists and has the correct paths.

### Use Shell Instead

If `type: "process"` doesn't work, the tasks are configured to use `type: "process"` with `shell: true`. If that fails, you can manually edit tasks.json to use:

```json
"type": "shell",
"command": "pnpm dev",
"options": {
  "cwd": "${workspaceFolder}/services/orchestrator"
}
```

## Quick Fix: Use Package Script

Instead of tasks, you can use:

```bash
# In Cursor terminal
pnpm start:all
```

This uses the PowerShell script to open separate windows (not integrated terminals).

## Best Practice

For Cursor integrated terminals, the manual method (Solution 3) is most reliable:
1. Create 5 terminals manually
2. Run commands in each
3. Rename terminals for easy identification







