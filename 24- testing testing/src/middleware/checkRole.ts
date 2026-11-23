import { RoleError } from "../lib/errors.ts";

import type { NextFunction, Request, Response } from "express";

export function checkRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    /// check current authed user
    const user = req.user!;

    /// check user role
    const current_role = user.role;

    /// if role in roles -> next
    if (roles.includes(current_role)) {
      next();
    } else {
      throw new RoleError();
    }
  };
}
