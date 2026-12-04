import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const { mockPool, mockDb, mockRedis, mockNotesQueue, mockConfig } = vi.hoisted(() => {
  process.env.NODE_ENV = "development";
  process.env.DATABASE_URL = "postgres://postgres:postgres@localhost:5432/app";
  process.env.REDIS_URL = "redis://localhost:6379";
  process.env.API_TOKEN = "test-token-with-at-least-16-chars";

  return {
    mockPool: {
      query: vi.fn(),
      end: vi.fn(),
    },
    mockDb: {
      insert: vi.fn(),
      select: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    mockRedis: {
      ping: vi.fn(),
      quit: vi.fn(),
    },
    mockNotesQueue: {
      add: vi.fn(),
      close: vi.fn(),
    },
    mockConfig: {
      NODE_ENV: "development" as "development" | "production",
      PORT: 3000,
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/app",
      REDIS_URL: "redis://localhost:6379",
      API_TOKEN: "test-token-with-at-least-16-chars",
      CORS_ORIGIN: undefined as string | undefined,
      LOG_LEVEL: "info" as const,
      ENABLE_DEBUG_ROUTES: false,
      DB_POOL_MAX: 10,
    },
  };
});

vi.mock("../src/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/config")>();
  return {
    ...actual,
    config: mockConfig,
  };
});

vi.mock("../src/db/client", () => ({
  pool: mockPool,
  db: mockDb,
}));

vi.mock("../src/queue", () => ({
  NOTES_QUEUE_NAME: "notes",
  COMPUTE_STATS_JOB: "compute-stats",
  redis: mockRedis,
  notesQueue: mockNotesQueue,
}));

vi.mock("../src/logger", async () => {
  const { default: pino } = await import("pino");
  return { logger: pino({ level: "silent" }) };
});

import { createApp } from "../src/app";

const AUTH_HEADER = `Bearer ${mockConfig.API_TOKEN}`;

const sampleNote = {
  id: 1,
  title: "First note",
  body: "Hello world",
  wordCount: null,
  readingMinutes: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("Notes API", () => {
  beforeEach(() => {
    mockConfig.NODE_ENV = "development";
    mockConfig.ENABLE_DEBUG_ROUTES = false;
  });

  describe("Health & Readiness", () => {
    it("GET /health returns 200 without hitting DB", async () => {
      const app = createApp();
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: "ok" });
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it("GET /ready returns 200 when Postgres and Redis are reachable", async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });
      mockRedis.ping.mockResolvedValueOnce("PONG");

      const app = createApp();
      const res = await request(app).get("/ready");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: "ready" });
    });

    it("GET /ready returns 503 when shutting down", async () => {
      const app = createApp({ isShuttingDown: () => true });
      const res = await request(app).get("/ready");
      expect(res.status).toBe(503);
      expect(res.body).toEqual({ status: "shutting_down" });
    });

    it("GET /ready returns 503 when Postgres or Redis fails", async () => {
      mockPool.query.mockRejectedValueOnce(new Error("connection refused"));
      mockRedis.ping.mockResolvedValueOnce("PONG");

      const app = createApp();
      const res = await request(app).get("/ready");
      expect(res.status).toBe(503);
      expect(res.body).toEqual({ status: "not_ready" });
    });
  });

  describe("Auth & Notes CRUD", () => {
    it("rejects /notes requests without valid Bearer token", async () => {
      const app = createApp();
      const res1 = await request(app).get("/notes");
      expect(res1.status).toBe(401);

      const res2 = await request(app)
        .get("/notes")
        .set("Authorization", "Bearer wrong-token");
      expect(res2.status).toBe(401);
    });

    it("POST /notes validates body and enqueues compute-stats", async () => {
      const returning = vi.fn().mockResolvedValueOnce([sampleNote]);
      const values = vi.fn().mockReturnValueOnce({ returning });
      mockDb.insert.mockReturnValueOnce({ values });
      mockNotesQueue.add.mockResolvedValueOnce({ id: "job-1" });

      const app = createApp();
      const res = await request(app)
        .post("/notes")
        .set("Authorization", AUTH_HEADER)
        .send({ title: "First note", body: "Hello world" });

      expect(res.status).toBe(201);
      expect(res.body.id).toBe(1);
      expect(mockNotesQueue.add).toHaveBeenCalledWith("compute-stats", { noteId: 1 });
    });

    it("POST /notes returns 400 for invalid payload", async () => {
      const app = createApp();
      const res = await request(app)
        .post("/notes")
        .set("Authorization", AUTH_HEADER)
        .send({ title: "" });

      expect(res.status).toBe(400);
      expect(mockDb.insert).not.toHaveBeenCalled();
    });

    it("GET /notes returns list of notes", async () => {
      const offset = vi.fn().mockResolvedValueOnce([sampleNote]);
      const limit = vi.fn().mockReturnValueOnce({ offset });
      const orderBy = vi.fn().mockReturnValueOnce({ limit });
      const from = vi.fn().mockReturnValueOnce({ orderBy });
      mockDb.select.mockReturnValueOnce({ from });

      const app = createApp();
      const res = await request(app)
        .get("/notes?limit=10&offset=0")
        .set("Authorization", AUTH_HEADER);

      expect(res.status).toBe(200);
      expect(res.body.notes).toHaveLength(1);
      expect(res.body.limit).toBe(10);
    });

    it("GET /notes/:id returns 400 for invalid id and 404 when missing", async () => {
      const app = createApp();
      const badRes = await request(app)
        .get("/notes/abc")
        .set("Authorization", AUTH_HEADER);
      expect(badRes.status).toBe(400);

      const where = vi.fn().mockResolvedValueOnce([]);
      const from = vi.fn().mockReturnValueOnce({ where });
      mockDb.select.mockReturnValueOnce({ from });

      const notFoundRes = await request(app)
        .get("/notes/999")
        .set("Authorization", AUTH_HEADER);
      expect(notFoundRes.status).toBe(404);
    });

    it("PUT /notes/:id updates note and enqueues compute-stats", async () => {
      const updatedNote = { ...sampleNote, title: "Updated" };
      const returning = vi.fn().mockResolvedValueOnce([updatedNote]);
      const where = vi.fn().mockReturnValueOnce({ returning });
      const set = vi.fn().mockReturnValueOnce({ where });
      mockDb.update.mockReturnValueOnce({ set });
      mockNotesQueue.add.mockResolvedValueOnce({ id: "job-2" });

      const app = createApp();
      const res = await request(app)
        .put("/notes/1")
        .set("Authorization", AUTH_HEADER)
        .send({ title: "Updated", body: "New body" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Updated");
      expect(mockNotesQueue.add).toHaveBeenCalledWith("compute-stats", { noteId: 1 });
    });

    it("DELETE /notes/:id returns 204 when deleted", async () => {
      const returning = vi.fn().mockResolvedValueOnce([{ id: 1 }]);
      const where = vi.fn().mockReturnValueOnce({ returning });
      mockDb.delete.mockReturnValueOnce({ where });

      const app = createApp();
      const res = await request(app)
        .delete("/notes/1")
        .set("Authorization", AUTH_HEADER);

      expect(res.status).toBe(204);
    });
  });

  describe("Debug routes & NODE_ENV error handling", () => {
    it("does not mount /debug when ENABLE_DEBUG_ROUTES is false", async () => {
      const app = createApp();
      const res = await request(app).get("/debug/boom");
      expect(res.status).toBe(404);
    });

    it("includes stack trace in development and hides it in production", async () => {
      mockConfig.ENABLE_DEBUG_ROUTES = true;
      mockConfig.NODE_ENV = "development";
      const devApp = createApp();
      const devRes = await request(devApp).get("/debug/boom");
      expect(devRes.status).toBe(500);
      expect(devRes.body.error).toBe("Boom! Intentional debug error");
      expect(devRes.body.stack).toBeDefined();

      mockConfig.NODE_ENV = "production";
      const prodApp = createApp();
      const prodRes = await request(prodApp).get("/debug/boom");
      expect(prodRes.status).toBe(500);
      expect(prodRes.body.error).toBe("Boom! Intentional debug error");
      expect(prodRes.body.stack).toBeUndefined();
    });
  });
});
