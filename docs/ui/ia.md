# Orchestrator UI — Information Architecture

## Navigation Map
```mermaid
flowchart TD
  root[OrchestratorUI]
  root --> admin[AdminConsole]
  root --> trader[TraderApp]
  admin --> adminOverview[Overview]
  admin --> adminUsers[Users]
  admin --> adminPayments[Payments]
  admin --> adminPolicies[Policies]
  admin --> adminServices[Services]
  admin --> adminAudit[AuditLogs]
  trader --> traderHome[Home]
  trader --> traderStrategies[Strategies]
  trader --> traderRuns[Runs_Backtests]
  trader --> traderOrders[Orders]
  trader --> traderMarket[MarketData]
  trader --> traderPortfolio[Portfolio]
  trader --> traderSettings[Settings]
```

## Route Table (role + plan gating)
| Path | Surface | Role Guard | Plan Requirement | Key APIs | Primary Components |
| --- | --- | --- | --- | --- | --- |
| `/login` | Shared | public | n/a | `/auth/login` | LoginForm |
| `/auth/me` (data) | Shared | auth | any | `/auth/me` | SessionProvider |
| `/admin` | Admin | admin | any | n/a | AdminShell |
| `/admin/overview` | Admin | admin | any | health endpoints, metrics feed | ServiceHealthCards, IncidentsList |
| `/admin/users` | Admin | admin | any | `/users`, `/payments/entitlements` | UsersTable, UserDrawer |
| `/admin/payments` | Admin | admin | any | `/payments/subscriptions`, `/payments/invoices`, Stripe events | SubscriptionsTable, InvoicesTable, EventsList |
| `/admin/policies` | Admin | admin | any | `/policies` (rate/risk/flags) | PoliciesTable, PolicyEditor |
| `/admin/services` | Admin | admin | any | `/health/*`, breaker toggles | ServiceGrid, BreakerToggle |
| `/admin/audit` | Admin | admin | any | `/audit` | AuditTable, AuditDetail |
| `/app` | Trader | trader/viewer | any | n/a | TraderShell |
| `/app/home` | Trader | trader/viewer | any | `/portfolio/positions`, `/orders/fills` | PositionsSummary, PnLChart, FillsList |
| `/app/strategies` | Trader | trader/viewer | any | `/strategies` | StrategiesTable, StrategyCard |
| `/app/strategies/:id` | Trader | trader/viewer | any | `/strategies/:id` | StrategyDetail, Editor |
| `/app/strategies/:id/run` | Trader | trader/viewer | pro+ | `/strategies/:id/run` | RunButton, ConfirmModal |
| `/app/strategies/:id/backtest` | Trader | trader/viewer | pro+ | `/strategies/:id/backtest` | BacktestButton, ParamsForm |
| `/app/runs` | Trader | trader/viewer | any | `/runs` | RunsTable |
| `/app/runs/:id` | Trader | trader/viewer | any | `/runs/:id` | RunDetail, LogsPane, EquityChart |
| `/app/orders` | Trader | trader/viewer | pro+ | `/orders/*` | OrderTicket, QuotePanel, FillsStream |
| `/app/market` | Trader | trader/viewer | any | `/market/quotes`, `/market/candles` | Watchlist, QuoteCard, CandlesChart |
| `/app/portfolio` | Trader | trader/viewer | any | `/portfolio/*`, `/orders/fills` | AccountsList, PositionsGrid, FillsTimeline |
| `/app/settings` | Trader | trader/viewer | any | `/auth/me`, `/brokers/*` | ProfilePanel, BrokerKeysForm, PlanUsage |

## Shared Layout & State
- Shell: Header (logo/title, search placeholder, notifications, profile/plan badge), SideNav (role-aware), Content area with breadcrumb slot.
- Session: `/auth/me` → `role`, `plan`, `entitlements`; cached via TanStack Query (stale 60s); error → unauthenticated state.
- API client: JSON fetch with `{ok:false,error:{code,message,details}}` normalization; `credentials: include` for cookie-based auth; retry disabled by default.
- Gating: Route-level RoleGuard; action-level PlanGuard; `UpgradeCTA` shown when blocked; tooltip explains reason.
- Loading/Error: skeletons for tables/cards/charts; inline banners for errors; retry buttons on transient failures.

## Data Sources by Page
- Auth/session: `/auth/login`, `/auth/me`.
- Payments/entitlements: `/payments/entitlements`, Stripe event log.
- Strategies: `/strategies`, `/strategies/:id`, `/strategies/:id/run`, `/strategies/:id/backtest`.
- Orders: `/orders/market|limit|stop`, `/orders/recent`, `/orders/fills`.
- Market data: `/market/quotes`, `/market/candles`.
- Portfolio: `/portfolio/accounts|positions|pnl`, `/orders/fills`.
- Admin health/services: `/health` endpoints per service, breaker toggles if exposed.
- Policies: `/policies` (rate/risk/feature flags).
- Audit: `/audit`.

## State/UX Guidelines
- Role guards at route level (`admin`, `trader`, `viewer`); plan gating at action level (pro+ for run/backtest/order).
- Show disabled controls with reason tooltip when gated; provide Upgrade CTA.
- Empty states: create strategy, connect broker, no positions, no incidents.
- Loading: skeletons for tables/cards/charts; optimistic only for strategy save; pessimistic for orders.
- Errors: inline banners with `{code,message}`; retry for transient (rate-limited/unavailable).

## Component Reuse & Composition
- Shell: Header (profile, plan badge, notifications), SideNav (route-driven), Toasts.
- Data display: DataTable (filters/sort/pagination), StatusChip, MetricCard, Chart wrappers.
- Forms: RHF+Zod inputs, ConfirmModal, DrawerForm; idempotency key hint for orders.
- Messaging: EmptyState, ErrorState, Skeletons, UpgradeCTA; banners for rate limits and auth expiry.

## Components Reused Across Surfaces
- Shell: Header (profile, plan badge, notifications), SideNav (route-driven), Toasts.
- Data display: DataTable (filters/sort/pagination), StatusChip, MetricCard, Chart wrappers.
- Forms: RHF+Zod inputs, ConfirmModal, DrawerForm.
- Messaging: EmptyState, ErrorState, Skeletons, UpgradeCTA.

