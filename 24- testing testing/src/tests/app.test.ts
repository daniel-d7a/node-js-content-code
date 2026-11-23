// Integration smoke test for the Express app.
import type { Express } from "express";
import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app.ts";
import { createDb } from "../db/index.ts";

describe("App smoke & fallback routes", () => {
  let app: Express;

  // Build the Express app once and inject the test database.
  beforeAll(() => {
    const testDb = createDb(process.env.DATABASE_URL!);
    app = createApp({ db: testDb, jwtSecret: process.env.JWT_SECRET! });
  });

  // Confirm unknown paths return HTTP 404 from the fallback page handler.
  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/non-existent-route");
    expect(res.statusCode).toBe(404);
  });
});
