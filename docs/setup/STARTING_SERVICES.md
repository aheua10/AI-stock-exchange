# Starting Services in Separate Terminals

## Quick Start

To start all services in separate terminal windows:

```bash
pnpm start:all
```

Or:

```bash
pnpm start:windows
```

## What Happens

This will:
1. ✅ Check if packages are built (builds them if needed)
2. ✅ Open 5 separate PowerShell terminal windows
3. ✅ Each window runs one service:
   - **Orchestrator** (Main API) - Port 3000
   - **Strategy Service** (NATS microservice)
   - **Executor Service** (NATS microservice)
   - **MarketData Service** (NATS microservice)
   - **Portfolio Service** (NATS microservice)

## Service Windows

Each terminal window will:
- Show the service name and description
- Display colored headers for easy identification
- Show if `.env` file is found
- Run the service in watch mode (auto-reload on changes)

## Service Endpoints

Once started:
- **Orchestrator API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/healthz

## Managing Services

### Stop a Service
- Close the terminal window, or
- Press `Ctrl+C` in that terminal

### Restart a Service
- Close the terminal window
- Run `pnpm start:all` again (it will only start stopped services)

### View Logs
- Each terminal shows logs for its service
- Watch for errors or connection issues
- Logs are color-coded by service

## Alternative: Start Services Individually

If you prefer to start services manually:

**Terminal 1 - Orchestrator:**
```bash
cd services/orchestrator
pnpm dev
```

**Terminal 2 - Strategy Service:**
```bash
cd services/strategy-svc
pnpm dev
```

**Terminal 3 - Executor Service:**
```bash
cd services/executor-svc
pnpm dev
```

**Terminal 4 - MarketData Service:**
```bash
cd services/marketdata-svc
pnpm dev
```

**Terminal 5 - Portfolio Service:**
```bash
cd services/portfolio-svc
pnpm dev
```

## Troubleshooting

### "Packages not built"
The script will automatically build packages if needed. Or manually:
```bash
pnpm build:packages
```

### Service won't start
1. Check the terminal window for error messages
2. Verify `.env` file exists in that service directory
3. Make sure Docker services are running: `docker compose ps`
4. Check if port is already in use

### All services in one terminal
Use `pnpm dev` instead - this runs all services in parallel in one terminal.







