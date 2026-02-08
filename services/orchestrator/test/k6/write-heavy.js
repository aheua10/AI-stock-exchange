import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.JWT || '';

export const options = {
  thresholds: {
    http_req_duration: ['p(95)<700'],
    http_req_failed: ['rate<0.05']
  },
  scenarios: {
    write_heavy: {
      executor: 'constant-vus',
      vus: Number(__ENV.VUS || 5),
      duration: __ENV.DURATION || '1m'
    }
  }
};

export default function () {
  const payload = JSON.stringify({
    symbol: 'AAPL',
    side: 'buy',
    type: 'market',
    qty: 1,
    timeInForce: 'day'
  });

  const res = http.post(`${BASE_URL}/orders/market`, payload, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`
    }
  });

  check(res, { '2xx/3xx': (r) => r.status >= 200 && r.status < 400 });
  sleep(1);
}

