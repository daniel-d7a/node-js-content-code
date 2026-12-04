import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';

// Custom metrics to highlight caching & rate-limiting in the summary
const rateLimitedRequests = new Counter('rate_limited_429');
const cacheHits = new Counter('cache_hits');
const cacheMisses = new Counter('cache_misses');
const successRate = new Rate('success_200_rate');

export const options = {
  stages: [
    { duration: '30s', target: 5 },   // Warm-up: 5 concurrent users
    { duration: '1m', target: 20 },   // Ramp up: 20 concurrent users (triggers slowdown & 429s)
    { duration: '30s', target: 30 },  // Peak: 30 concurrent users
  ],
};

export default function () {
  // Alternate between listing all products and fetching a single product (1..5)
  const productId = Math.floor(Math.random() * 5) + 1;
  const url = Math.random() < 0.3
    ? `${BASE_URL}/products`
    : `${BASE_URL}/products/${productId}`;

  const res = http.get(url);

  const is200 = res.status === 200;
  successRate.add(is200);

  if (res.status === 429) {
    rateLimitedRequests.add(1);
  }

  const cacheHeader = res.headers['X-Cache'] || res.headers['x-cache'];
  if (cacheHeader === 'HIT') {
    cacheHits.add(1);
  } else if (cacheHeader === 'MISS') {
    cacheMisses.add(1);
  }

  check(res, {
    'status is 200': (r) => r.status === 200,
    'not rate limited (429)': (r) => r.status !== 429,
  });

  sleep(0.2);
}
