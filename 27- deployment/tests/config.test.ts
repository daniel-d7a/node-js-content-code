import { describe, it, expect, vi } from "vitest";

vi.hoisted(() => {
  process.env.NODE_ENV = "development";
  process.env.DATABASE_URL = "postgres://postgres:postgres@localhost:5432/app";
  process.env.REDIS_URL = "redis://localhost:6379";
  process.env.API_TOKEN = "test-token-with-at-least-16-chars";
});

import { parseConfig } from "../src/config";

const baseEnv: NodeJS.ProcessEnv = {
  NODE_ENV: "development",
  DATABASE_URL: "postgres://postgres:postgres@localhost:5432/app",
  REDIS_URL: "redis://localhost:6379",
  API_TOKEN: "test-token-with-at-least-16-chars",
};

describe("parseConfig", () => {
  it("parses valid minimal env with expected defaults", () => {
    const result = parseConfig(baseEnv);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.PORT).toBe(3000);
      expect(result.data.LOG_LEVEL).toBe("info");
      expect(result.data.ENABLE_DEBUG_ROUTES).toBe(false);
      expect(result.data.DB_POOL_MAX).toBe(10);
    }
  });

  it("parses ENABLE_DEBUG_ROUTES string 'false' as boolean false", () => {
    const result = parseConfig({ ...baseEnv, ENABLE_DEBUG_ROUTES: "false" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.ENABLE_DEBUG_ROUTES).toBe(false);
    }
  });

  it("parses ENABLE_DEBUG_ROUTES string 'true' as boolean true", () => {
    const result = parseConfig({ ...baseEnv, ENABLE_DEBUG_ROUTES: "true" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.ENABLE_DEBUG_ROUTES).toBe(true);
    }
  });

  it("fails when DATABASE_URL is missing", () => {
    const { DATABASE_URL: _, ...withoutDb } = baseEnv;
    const result = parseConfig(withoutDb);
    expect(result.success).toBe(false);
  });

  it("fails when API_TOKEN is shorter than 16 characters", () => {
    const result = parseConfig({ ...baseEnv, API_TOKEN: "short" });
    expect(result.success).toBe(false);
  });

  it("rejects wildcard CORS_ORIGIN in production", () => {
    const result = parseConfig({
      ...baseEnv,
      NODE_ENV: "production",
      CORS_ORIGIN: "*",
    });
    expect(result.success).toBe(false);
  });

  it("allows wildcard CORS_ORIGIN in development", () => {
    const result = parseConfig({
      ...baseEnv,
      NODE_ENV: "development",
      CORS_ORIGIN: "*",
    });
    expect(result.success).toBe(true);
  });
});
