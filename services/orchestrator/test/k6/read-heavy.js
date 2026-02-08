import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3000';

export const options = {
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.02']
  },
  scenarios: {
    read_heavy: {
      executor: 'constant-vus',
      vus: Number(__ENV.VUS || 10),
      duration: __ENV.DURATION || '1m'
    }
  }
};

export default function () {
  const res = http.get(`${BASE_URL}/market/quotes?symbol=AAPL`);
  check(res, { '200': (r) => r.status === 200 });
  sleep(1);
}

