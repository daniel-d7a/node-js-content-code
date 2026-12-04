import { Router } from "express";
import { pool } from "../db/client";
import { redis } from "../queue";
import { logger } from "../logger";

export function createHealthRouter(isShuttingDown: () => boolean): Router {
  const router = Router();

  router.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  router.get("/ready", async (_req, res) => {
    if (isShuttingDown()) {
      res.status(503).json({ status: "shutting_down" });
      return;
    }

    try {
      await Promise.all([pool.query("SELECT 1"), redis.ping()]);
      res.status(200).json({ status: "ready" });
    } catch (err) {
      logger.warn({ err }, "Readiness check failed");
      res.status(503).json({ status: "not_ready" });
    }
  });

  return router;
}
