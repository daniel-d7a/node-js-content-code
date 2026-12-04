import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { config } from "../config";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid Authorization header" });
    return;
  }

  const token = header.slice("Bearer ".length);
  const expected = Buffer.from(config.API_TOKEN);
  const actual = Buffer.from(token);

  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    res.status(401).json({ error: "Invalid API token" });
    return;
  }

  next();
}
