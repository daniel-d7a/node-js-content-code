import type { RequestHandler } from "express";
import z from "zod";

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (result.success) {
      req.body = result.data;
      next();
    } else {
      const tree = z.treeifyError(result.error) as { properties?: unknown };
      return res.status(422).json({ errors: tree.properties ?? {} });
    }
  };
}

export function validateParams(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (result.success) {
      next();
    } else {
      const tree = z.treeifyError(result.error) as { properties?: unknown };
      return res.status(422).json({ errors: tree.properties ?? {} });
    }
  };
}
