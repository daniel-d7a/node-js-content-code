import type { Request, Response, NextFunction } from "express";
import { config } from "../config";
import { logger } from "../logger";

export interface HttpError extends Error {
  status?: number;
}

export function errorHandler(
  err: HttpError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;

  logger.error(
    {
      err,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      status,
    },
    "Request error"
  );

  res.status(status).json({
    error: err.message || "Internal Server Error",
    ...(config.NODE_ENV !== "production" ? { stack: err.stack } : {}),
  });
}
