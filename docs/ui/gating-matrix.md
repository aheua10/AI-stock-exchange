# Role & Plan Gating Matrix

## Roles → Route Access
| Route | Admin | Trader | Viewer |
| --- | --- | --- | --- |
| `/admin/*` | ✅ | ❌ | ❌ |
| `/app/*` | ✅ | ✅ | ✅ (read-only) |

## Plans → Action Access (Trader Surface)
| Action | Free | Pro | Enterprise |
| --- | --- | --- | --- |
| View strategies/runs/orders/market/portfolio | ✅ | ✅ | ✅ |
| Save strategy | ✅ | ✅ | ✅ |
| Run strategy | ❌ | ✅ | ✅ |
| Backtest strategy | ❌ | ✅ | ✅ |
| Place orders | ❌ | ✅ | ✅ |
| Export runs/backtests CSV | ❌ | ✅ | ✅ |
| Advanced indicators/long history | ❌ | ✅ | ✅ |

## Combined Guard Examples
- Route guard: deny `/admin` if role ≠ admin → redirect to `/app/home`.
- Action guard: disable Run/Backtest/Order buttons when `plan < pro`; show tooltip \"Requires pro plan\" and Upgrade CTA.
- Viewer role: allow read of trader pages; hide/disable all mutate actions.

## UX Rules
- Prefer disable with reason tooltip; hide only if confidential.
- Show Upgrade CTA near gated actions; keep context (do not jump to pricing page).
- On 403/402 from API, surface code/message inline; offer retry after upgrade.
- Respect idempotency key for orders; show hint when missing.

## Error/Rate Limit Handling
- Rate limited: show banner with retry after, backoff; keep form state.
- Auth expired: force re-login, preserve unsaved inputs where possible.

## Observability/Audit Expectations
- Admin overrides: audit action `entitlement.override` with actor/target/plan/active.
- Policy updates: audit `policy.update` with before/after.
- Strategy runs/backtests/orders: log userId, strategyId/orderId, plan at time of action.

