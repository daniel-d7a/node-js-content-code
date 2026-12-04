import express from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { config } from "./config";
import { logger } from "./logger";
import { createHealthRouter } from "./routes/health";
import { notesRouter } from "./routes/notes";
import { debugRouter } from "./routes/debug";
import { errorHandler } from "./middleware/error";

export interface AppOptions {
  isShuttingDown?: () => boolean;
}

export function createApp(options: AppOptions = {}) {
  const app = express();
  const isShuttingDown = options.isShuttingDown ?? (() => false);

  app.set("trust proxy", 1);

  if (config.CORS_ORIGIN) {
    app.use(cors({ origin: config.CORS_ORIGIN }));
  } else if (config.NODE_ENV === "development") {
    app.use(cors());
  }

  app.use(express.json());
  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({ ip: req.ip }),
    })
  );

  app.use(createHealthRouter(isShuttingDown));
  app.use("/notes", notesRouter);

  if (config.ENABLE_DEBUG_ROUTES) {
    logger.warn("Debug routes are enabled (/debug/slow, /debug/boom)");
    app.use("/debug", debugRouter);
  }

  app.use(errorHandler);

  return app;
}
