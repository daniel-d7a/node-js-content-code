import type { RequestHandler } from "express";
import z from "zod";
import { AuthError } from "../lib/errors.ts";

export function validateBody(schema: z.ZodObject): RequestHandler {
  return (req, _res, next) => {
    const body = req.body;
    const result = schema.safeParse(body);

    if (result.success) {
      next();
    } else {
      throw new AuthError();

      // return res
      //   .status(422)
      //   .json({ errors: z.treeifyError(result.error).properties });
    }
  };
}
