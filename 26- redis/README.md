# Redis Caching Demo (with Slow/Rate-Limited API & k6)

A classroom demo showing how **Redis** protects a slow, rate-limited upstream API (`data-api`) from getting overwhelmed under load.

## Architecture

```
k6 (load test) ──► user-api (:4000) ──► data-api (:4001)
                        │
                        ▼ (uncomment to enable)
                   Redis (:6379)
```

- **`data-api/`** (`:4001`): Simulates a slow upstream API (`400ms` base delay + `120ms` per concurrent request) with a strict rate limit (`20` requests per `10` seconds → `429 Too Many Requests`).
- **`user-api/`** (`:4000`): Normal API that calls `data-api`. Has Redis caching (`redis` v4) wired up and **commented out** in `user-api/server.js` (`REDIS STEP 1`, `2`, `3`).
- **`load-test/k6-script.js`**: 2-minute k6 load test ramping from 5 → 20 → 30 VUs.
- **`docker-compose.yml`**: Runs Redis (`redis:7-alpine`) on port `6379`.

---

## 1. Setup

Start Redis with Docker:
```bash
docker compose up -d
```

Install dependencies for both APIs:
```bash
cd data-api && npm install
cd ../user-api && npm install
```

Start both APIs (in separate terminals):
```bash
# Terminal 1
cd data-api && npm start

# Terminal 2
cd user-api && npm start
```

---

## 2. Run k6 WITHOUT Redis (Observe Slowdown & 429s)

```bash
cd load-test && npm start
# or from the root: k6 run load-test/k6-script.js
```

Or run `k6` using Docker:
```bash
docker run --rm -i --add-host=host.docker.internal:host-gateway \
  -e BASE_URL=http://host.docker.internal:4000 \
  grafana/k6 run - < load-test/k6-script.js
```

**What to point out to students:**
- Watch the `data-api` terminal: latency climbs from ~500ms to several seconds as concurrent requests pile up, followed by `429 RATE LIMITED` logs.
- In the k6 summary, look at `http_req_duration` (high avg/p95), `rate_limited_429` (many failed requests), and `success_200_rate` (< 100%).

---

## 3. Enable Redis Caching & Re-run k6

1. Open `user-api/server.js` and uncomment the three `REDIS STEP` blocks (`STEP 1`, `STEP 2`, `STEP 3`).
2. Restart `user-api` (`Ctrl+C`, then `npm start`).
3. Re-run the exact same 2-minute k6 test:

```bash
cd load-test && npm start
# or via Docker:
docker run --rm -i --add-host=host.docker.internal:host-gateway \
  -e BASE_URL=http://host.docker.internal:4000 \
  grafana/k6 run - < load-test/k6-script.js
```

**What to point out to students:**
- `data-api` only receives **6 requests** every 30 seconds (the cache TTL) instead of thousands.
- `rate_limited_429` drops to **0** and `success_200_rate` becomes **100%**.
- `http_req_duration` drops from seconds down to a few milliseconds, with `cache_hits` handling almost all traffic.
