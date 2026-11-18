import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { safeEnv } from "../lib/env.ts";
import type { TokenUser } from "../types/tokenUser.ts";

export const checkAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies.node_api_token;

  try {
    req.user = jwt.verify(token, safeEnv.JWT_SECRET) as TokenUser;
    next();
  } catch {
    return res.status(401).json({
      error: "invalid token",
    });
  }
};

// export function checkAuth(req: Request, res: Response, next: NextFunction) {
//   const token = req.cookies.node_api_token;

//   try {
//     req.user = jwt.verify(token, process.env.JWT_SECRET);
//     next();
//   } catch {
//     return res.status(401).json({
//       error: "invalid token",
//     });
//   }
// }
