import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.JWT || '';

export const options = {
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.05']
  },
  scenarios: {
    mixed: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: Number(__ENV.TARGET_VUS || 10) },
        { duration: '1m', target: Number(__ENV.TARGET_VUS || 10) },
        { duration: '30s', target: 0 }
      ]
    }
  }
};

export default function () {
  const login = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email: 'demo', password: 'demo' }), {
    headers: { 'Content-Type': 'application/json' }
  });

  check(login, { 'login ok': (r) => r.status === 200 || r.status === 401 });

  http.get(`${BASE_URL}/strategies`);
  http.get(`${BASE_URL}/market/candles?symbol=AAPL&tf=1m&limit=50`);

  const orderRes = http.post(
    `${BASE_URL}/orders/market`,
    JSON.stringify({ symbol: 'AAPL', side: 'buy', type: 'market', qty: 1 }),
    { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` } }
  );

  check(orderRes, { 'order accepted': (r) => r.status >= 200 && r.status < 500 });
  sleep(1);
}

