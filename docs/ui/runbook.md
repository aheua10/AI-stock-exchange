# UI Runbook (Web)

## Dev
```bash
cd packages/web
pnpm install
pnpm dev
# app available at http://localhost:3000
```

## Build
```bash
pnpm build
```

## Tests
- Unit/Component: `pnpm test`
- E2E (requires dev server on port 3000): `pnpm test:e2e`
  - Configure `PLAYWRIGHT_BASE_URL` if non-default.

## Env
- `NEXT_PUBLIC_API_BASE_URL` — orchestrator HTTP base URL.
- Auth: `/auth/me` is called on load; ensure orchestrator running with JWT keys.

## Auth/Plan Behavior
- Without a session, UI defaults to `viewer` role and `free` plan (read-only).
- Admin routes require `admin` role; guarded with `RoleGate`.
- Paid actions (run/backtest/order) require `pro+`; `PlanGuard` shows upgrade CTA.

## Structure
- Routes: `/admin/*` (admin console), `/app/*` (trader app).
- Shared UI: `src/components/ui/*`, nav config in `src/config/nav.ts`.
- Session/API: `src/lib/session.tsx`, `src/lib/apiClient.ts`.

