import express from 'express';

// === REDIS STEP 1: Import & connect Redis client ===
import { createClient } from 'redis';
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});
redisClient.on('error', (err) => console.error('[user-api] Redis Client Error:', err));
await redisClient.connect();
console.log('[user-api] Connected to Redis');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_API_URL = process.env.DATA_API_URL || 'http://localhost:4001';
const CACHE_TTL_SECONDS = 30;

async function fetchFromDataApi(cacheKey, upstreamPath, res) {
  const start = Date.now();

  // === REDIS STEP 2: Return cached response if available ===
  const cached = await redisClient.get(cacheKey);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({
      ...JSON.parse(cached),
      source: 'redis-cache',
      userApiDurationMs: Date.now() - start,
    });
  }

  try {
    const upstreamResponse = await fetch(`${DATA_API_URL}${upstreamPath}`);
    const payload = await upstreamResponse.json();

    if (!upstreamResponse.ok) {
      return res.status(upstreamResponse.status).json({
        ...payload,
        userApiDurationMs: Date.now() - start,
      });
    }

    // === REDIS STEP 3: Cache successful response in Redis with TTL ===
    await redisClient.set(cacheKey, JSON.stringify(payload), {
      EX: CACHE_TTL_SECONDS,
    });

    res.set('X-Cache', 'MISS');
    return res.json({
      ...payload,
      userApiDurationMs: Date.now() - start,
    });
  } catch (err) {
    console.error('[user-api] Failed to reach data-api:', err.message);
    return res.status(502).json({
      error: 'Bad Gateway - unable to reach data-api',
      details: err.message,
    });
  }
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'user-api' });
});

app.get('/products', (req, res) => {
  return fetchFromDataApi('products:all', '/api/products', res);
});

app.get('/products/:id', (req, res) => {
  const { id } = req.params;
  return fetchFromDataApi(`products:${id}`, `/api/products/${id}`, res);
});

app.listen(PORT, () => {
  console.log(`user-api listening on http://localhost:${PORT}`);
  console.log(`Upstream data-api: ${DATA_API_URL}`);
});
