import { createApp } from "./app";
import { config } from "./config";
import { logger } from "./logger";
import { pool } from "./db/client";
import { notesQueue, redis } from "./queue";

let shuttingDown = false;
const app = createApp({ isShuttingDown: () => shuttingDown });

const server = app.listen(config.PORT, "0.0.0.0", () => {
  logger.info({ port: config.PORT, env: config.NODE_ENV }, "API server listening");
});

function shutdown(signal: string): void {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  logger.info({ signal }, "Shutdown signal received, closing server");

  const forceExitTimer = setTimeout(() => {
    logger.error("Forced shutdown after 10s timeout");
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async (err) => {
    if (err) {
      logger.error({ err }, "Error closing HTTP server");
    }

    try {
      await notesQueue.close();
      await redis.quit();
      await pool.end();
      clearTimeout(forceExitTimer);
      logger.info("Graceful shutdown complete");
      process.exit(err ? 1 : 0);
    } catch (closeErr) {
      logger.error({ err: closeErr }, "Error during resource cleanup");
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
