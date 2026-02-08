# Orchestrator UI — Key User Flows

Each flow lists preconditions, steps, API calls, success/failure handling, and audit/log expectations.

## Shared — Login & Entitlement Load
- Preconditions: user has credentials; server exposes `/auth/login`, `/auth/me`.
- Steps: submit credentials → receive JWT → store (httpOnly or memory) → call `/auth/me` → set `role`, `plan`, `entitlements` → render allowed routes.
- Success UI: redirect to `/admin` (admin) or `/app/home` (trader/viewer); header shows plan badge.
- Failure UI: inline error (code/message); retry; lockout messaging on repeated failures.
- Audit/log: auth attempt, result, userId if known.

## Admin — User Entitlement Override
- Preconditions: role=admin; user exists.
- Steps: `/admin/users` list → select user → drawer shows roles, plan, entitlements timeline → click \"Set plan\" → choose `free|pro|enterprise`, active toggle → confirm.
- APIs: GET `/users?search` ; GET `/payments/entitlements?userId` ; POST `/payments/entitlements` (or `/payments/entitlements/override`).
- Success UI: toast; timeline updates; badge updates.
- Failure UI: inline error banner; keep drawer open; allow retry.
- Audit/log: action `entitlement.override`, actor admin, target userId, new plan/active.

## Admin — Policy Update (rate/risk/flags)
- Preconditions: role=admin.
- Steps: `/admin/policies` table → select policy → edit drawer → submit.
- APIs: GET `/policies`; PUT `/policies/:id`.
- Success UI: toast; table row updates; change log entry shown.
- Failure UI: inline error; rollback to previous values; retry CTA.
- Audit/log: action `policy.update`, actor admin, policyId, diff.

## Admin — Service Health Check
- Preconditions: role=admin.
- Steps: `/admin/overview` → view cards (status/latency/error rate) → incidents list → click service → details/logs link.
- APIs: `/health/orchestrator`, `/health/strategy`, `/health/executor`, `/health/marketdata`, `/health/portfolio`; optional `/incidents`.
- Success UI: green/amber/red chips; trend sparkline.
- Failure UI: error banner if health fetch fails; retry button.
- Audit/log: view events optional; breaker toggles logged if used.

## Trader — Strategy Create + Run
- Preconditions: role=trader/viewer; plan pro+ to run.
- Steps: `/app/strategies` → New → editor (code + params) → Save (POST `/strategies`) → Run (POST `/strategies/:id/run`) → show run card in queue.
- Success UI: save toast; run status chip (queued/running/done/error); link to run detail.
- Failure UI: validation errors inline; run errors show code/message; allow retry.
- Audit/log: actions `strategy.create`, `strategy.run.request` with userId/strategyId.

## Trader — Backtest
- Preconditions: role=trader/viewer; plan pro+.
- Steps: open strategy or runs tab → start backtest (POST `/strategies/:id/backtest`) → poll `/runs/:id` or `/backtests/:id`.
- Success UI: equity curve, drawdown, stats (Sharpe, CAGR, maxDD), trades list; CSV export.
- Failure UI: banner with error code; keep parameters; retry CTA.
- Audit/log: `strategy.backtest.request` with params.

## Trader — Order Ticket
- Preconditions: role=trader/viewer; plan pro+; broker linked if required.
- Steps: `/app/orders` → select symbol/side/type/qty/limit|stop/TIF → submit (POST `/orders/{type}`) with Idempotency-Key header → show pending → stream fills.
- APIs: `/market/quotes?symbol`, `/orders/{type}`, `/orders/fills` (poll or stream).
- Success UI: pending state then filled/rejected; fills list updates.
- Failure UI: inline error with broker code; retry or adjust qty/price.
- Audit/log: `order.place` with idempotency key; result events.

## Trader — Backtest/Run Review
- Preconditions: role=trader/viewer.
- Steps: `/app/runs` → select item → detail page with logs, metrics, charts.
- APIs: `/runs`, `/runs/:id`, logs endpoint if separate.
- Success UI: equity/drawdown charts; trades table; download CSV.
- Failure UI: error banner with retry.

## Trader — Portfolio
- Preconditions: role=trader/viewer.
- Steps: `/app/portfolio` → accounts list → positions grid → fills timeline → ledger modal.
- APIs: `/portfolio/accounts`, `/portfolio/positions`, `/orders/fills`, `/portfolio/ledger`.
- Success UI: PnL, exposure, filters; broker connect CTA if none.
- Failure UI: banner with retry; empty state if no accounts.

## Trader — Market Data
- Preconditions: role=trader/viewer.
- Steps: `/app/market` → search or watchlist → view quote card → candles chart with timeframe/indicators → optional export.
- APIs: `/market/quotes`, `/market/candles`.
- Success UI: chart renders; indicators toggle; export link.
- Failure UI: inline error; cached last-good display if available.

## Settings (Trader)
- Preconditions: role=trader/viewer.
- Steps: `/app/settings` → manage broker keys, notifications, sessions, plan/usage.
- APIs: `/brokers/*`, `/auth/me`, `/notifications/*`.
- Success UI: saved state confirmation; plan usage meter.
- Failure UI: inline error; keep form state.

