# Running Services in Cursor Editor Terminals

## Method 1: Using Tasks (Recommended)

### Start All Services at Once

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "Tasks: Run Task"
3. Select **"Start: All Services"**

This will:
- Build packages first
- Open 5 separate terminal tabs in Cursor
- Each terminal runs one service

### Start Individual Services

1. Press `Ctrl+Shift+P`
2. Type "Tasks: Run Task"
3. Select the service you want:
   - **Start: Orchestrator**
   - **Start: Strategy Service**
   - **Start: Executor Service**
   - **Start: MarketData Service**
   - **Start: Portfolio Service**

## Method 2: Using Debug/Launch Configuration

1. Go to the **Run and Debug** panel (Ctrl+Shift+D)
2. Select **"Start All Services"** from the dropdown
3. Click the green play button

This launches all services in separate integrated terminals.

## Method 3: Manual Terminal Creation

### Quick Way

1. Open terminal: `` Ctrl+` ``
2. Click the **+** button (or split icon) to create new terminals
3. Create 5 terminals total
4. In each terminal, run:
   ```bash
   # Terminal 1
   cd services/orchestrator && pnpm dev
   
   # Terminal 2
   cd services/strategy-svc && pnpm dev
   
   # Terminal 3
   cd services/executor-svc && pnpm dev
   
   # Terminal 4
   cd services/marketdata-svc && pnpm dev
   
   # Terminal 5
   cd services/portfolio-svc && pnpm dev
   ```

### Using Terminal Split

1. Open one terminal: `` Ctrl+` ``
2. Right-click in terminal → **Split Terminal** (or `Ctrl+Shift+5`)
3. Repeat to create 5 terminals
4. Run commands in each

## Terminal Management

### Rename Terminals

Right-click on terminal tab → **Rename**

Suggested names:
- `Orchestrator (3000)`
- `Strategy Service`
- `Executor Service`
- `MarketData Service`
- `Portfolio Service`

### Stop Services

- Click the trash icon on terminal tab, or
- Press `Ctrl+C` in the terminal

### View All Terminals

Click the terminal dropdown to see all active terminals.

## Keyboard Shortcuts

- `` Ctrl+` `` - Toggle terminal
- `Ctrl+Shift+5` - Split terminal
- `Ctrl+Shift+` `` - Create new terminal
- `Ctrl+PageUp/PageDown` - Switch between terminal tabs

## Tips

1. **Color Code**: Use terminal colors to distinguish services
2. **Pin Important**: Pin the Orchestrator terminal for easy access
3. **Group by Service**: Use terminal groups to organize
4. **Watch Logs**: Each terminal shows real-time logs for its service

## Troubleshooting

### "Task not found"
- Make sure `.vscode/tasks.json` exists in the project root
- Reload Cursor window: `Ctrl+Shift+P` → "Reload Window"

### Terminal won't start
- Check if packages are built: `pnpm build:packages`
- Verify `.env` files exist in service directories
- Check Docker is running: `docker compose ps`

### Services not connecting
- Ensure all services have correct `NATS_URL` in `.env`
- Check Docker services are running
- Verify ports aren't in use







