import express from 'express';

const app = express();
const PORT = process.env.PORT || 4001;

// Simulated catalog data
const PRODUCTS = [
  { id: 1, name: 'Mechanical Keyboard', price: 129.99, stock: 42 },
  { id: 2, name: 'Noise-Canceling Headphones', price: 249.50, stock: 18 },
  { id: 3, name: '4K USB-C Monitor', price: 499.00, stock: 9 },
  { id: 4, name: 'Ergonomic Mouse', price: 79.99, stock: 65 },
  { id: 5, name: 'Laptop Stand', price: 39.99, stock: 120 },
];

// --- Rate Limiter Config (20 requests per 10 seconds) ---
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 10_000;
let windowStart = Date.now();
let requestCount = 0;

// --- Load-based Latency Config ---
const BASE_DELAY_MS = 400;
const PER_CONCURRENT_DELAY_MS = 120;
let activeRequests = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function rateLimiter(req, res, next) {
  const now = Date.now();
  if (now - windowStart >= RATE_LIMIT_WINDOW_MS) {
    windowStart = now;
    requestCount = 0;
  }

  requestCount += 1;

  if (requestCount > RATE_LIMIT_MAX) {
    const retryAfterSeconds = Math.ceil((windowStart + RATE_LIMIT_WINDOW_MS - now) / 1000);
    res.set('Retry-After', String(retryAfterSeconds));
    console.log(`[data-api] 429 RATE LIMITED ${req.method} ${req.originalUrl} (count=${requestCount}/${RATE_LIMIT_MAX})`);
    return res.status(429).json({
      error: 'Too Many Requests - data-api rate limit exceeded',
      limit: RATE_LIMIT_MAX,
      windowSeconds: RATE_LIMIT_WINDOW_MS / 1000,
      retryAfterSeconds,
    });
  }

  next();
}

// Simulates an expensive database query that gets slower as concurrency rises
async function simulateSlowUpstream(req, res, next) {
  activeRequests += 1;
  const delayMs = BASE_DELAY_MS + activeRequests * PER_CONCURRENT_DELAY_MS;

  res.on('finish', () => {
    activeRequests = Math.max(0, activeRequests - 1);
  });

  await sleep(delayMs);
  req.simulatedDelayMs = delayMs;
  next();
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'data-api' });
});

app.get('/api/products', rateLimiter, simulateSlowUpstream, (req, res) => {
  console.log(`[data-api] 200 GET /api/products (delay=${req.simulatedDelayMs}ms, active=${activeRequests})`);
  res.json({
    source: 'data-api',
    simulatedDelayMs: req.simulatedDelayMs,
    data: PRODUCTS,
  });
});

app.get('/api/products/:id', rateLimiter, simulateSlowUpstream, (req, res) => {
  const id = Number(req.params.id);
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  console.log(`[data-api] 200 GET /api/products/${id} (delay=${req.simulatedDelayMs}ms, active=${activeRequests})`);
  res.json({
    source: 'data-api',
    simulatedDelayMs: req.simulatedDelayMs,
    data: product,
  });
});

app.listen(PORT, () => {
  console.log(`data-api listening on http://localhost:${PORT}`);
  console.log(`Rate limit: ${RATE_LIMIT_MAX} req / ${RATE_LIMIT_WINDOW_MS / 1000}s | Base delay: ${BASE_DELAY_MS}ms (+${PER_CONCURRENT_DELAY_MS}ms per concurrent req)`);
});
