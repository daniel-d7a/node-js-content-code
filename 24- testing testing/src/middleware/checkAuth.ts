import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { safeEnv } from "../lib/env.ts";
import type { TokenUser } from "../types/tokenUser.ts";

export function createCheckAuth(jwtSecret: string): RequestHandler {
  return (req, res, next) => {
    const token = req.cookies.node_api_token;

    try {
      req.user = jwt.verify(token, jwtSecret) as TokenUser;
      next();
    } catch {
      return res.status(401).json({
        error: "invalid token",
      });
    }
  };
}

export const checkAuth: RequestHandler = createCheckAuth(safeEnv.JWT_SECRET);
