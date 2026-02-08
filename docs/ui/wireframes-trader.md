# Trader Wireframes (ASCII)

## Home
```
Header | SideNav (Home, Strategies, Runs, Orders, Market, Portfolio, Settings)
--------------------------------------------------
Top Metrics: Balance | Day PnL | Open Positions | Alerts
PNL Chart (area) | Positions Summary (table mini)
Recent Fills list
Alerts/Notifications panel
--------------------------------------------------
```

## Strategies
```
Filters (search, status, tag)
Cards/Table: Name | Status | Updated | Tags | Actions [Edit][Run][Backtest]
CTA: [New Strategy]
Detail/Editor:
  - Code editor pane
  - Params form (Zod-driven)
  - Docs/help pane
  - Actions: Save, Run (pro+), Backtest (pro+)
  - Versions/history list
--------------------------------------------------
```

## Runs & Backtests
```
Table: Name | Type (run/backtest) | Status | Started | Metrics (Sharpe/CAGR/DD) | Actions
Detail:
  - Status chip, timestamps
  - Logs panel
  - Charts: Equity curve, Drawdown
  - Trades table
  - Actions: Download CSV, Rerun/Retry
--------------------------------------------------
```

## Orders
```
Quote/Price Panel: Symbol lookup | Bid/Ask | Spread | 52w range
Order Ticket:
  - Symbol, Side, Type, Qty, Limit/Stop, TIF
  - Idempotency key hint
  - Submit (pro+)
Recent Orders table + Fills stream (polling placeholder)
Error banner area
--------------------------------------------------
```

## Market Data
```
Watchlist (symbols, last, change)
Search bar (symbol lookup)
Quote Card
Candles Chart with timeframe selector + indicators presets
Export button
--------------------------------------------------
```

## Portfolio
```
Accounts list (broker, status, connect CTA)
Positions Grid: Symbol | Qty | Avg | Last | PnL | Exposure
Fills Timeline
Ledger Modal (cash movements)
--------------------------------------------------
```

## Settings
```
Profile summary + Plan badge + Usage meter
Broker API keys form
Notifications preferences
Active sessions list
Security reminders
--------------------------------------------------
```

