import express from "express";

const app = express();

app.get("/slow", async (req, res) => {
  await new Promise((resolve) => {
    setTimeout(resolve, 5000);
  });
  res.json("done");
});

const server = app.listen(3000, () => {
  console.log("server started");
});

function shutdown(signal) {
  console.info({ signal }, "Shutdown signal received, closing server");

  const forceExitTimer = setTimeout(() => {
    console.error("Forced shutdown after 10s timeout");
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async (err) => {
    if (err) {
      console.error({ err }, "Error closing HTTP server");
    }

    try {
      clearTimeout(forceExitTimer);
      console.info("Graceful shutdown complete");
      process.exit(err ? 1 : 0);
    } catch (closeErr) {
      logger.error({ err: closeErr }, "Error during resource cleanup");
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
