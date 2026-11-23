import type { TokenUser } from "./tokenUser.ts";

declare global {
  namespace Express {
    interface Request {
      user?: TokenUser;
    }
  }
}

export {};
