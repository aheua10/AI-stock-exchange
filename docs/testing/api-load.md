# API Load/Stress (k6)

Scripts live under `services/orchestrator/test/k6/`.

## Scenarios
- `read-heavy.js`: quotes/candles read load (p95 < 500ms, fail < 2%).
- `write-heavy.js`: order placement load (p95 < 700ms, fail < 5%).
- `mixed.js`: login → list strategies → candles → place order (p95 < 800ms, fail < 5%).

## Run
```bash
cd services/orchestrator
API_BASE_URL=http://localhost:3000 \
JWT=eyJ... \ # required for write/mixed
VUS=10 DURATION=1m TARGET_VUS=10 \
k6 run test/k6/read-heavy.js
```

## Notes
- Ensure Postgres/Redis/NATS + orchestrator are running.
- Provide a valid JWT for write/mixed scenarios.
- Adjust VUs/duration with env vars per script.

### Smoke profile (fast)
```bash
API_BASE_URL=http://localhost:3000 VUS=2 DURATION=15s TARGET_VUS=2 \
k6 run test/k6/mixed.js
```

### Env hints
- `API_BASE_URL`: orchestrator base URL
- `JWT`: bearer for write/mixed
- `VUS`, `DURATION`: steady state for read/write
- `TARGET_VUS`: ramp target for mixed

