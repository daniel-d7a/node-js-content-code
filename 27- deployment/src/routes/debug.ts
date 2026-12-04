import { Router } from "express";

export const debugRouter = Router();

debugRouter.get("/slow", async (req, res) => {
  const rawMs = Number(req.query.ms ?? 8000);
  const ms = Number.isFinite(rawMs) ? Math.min(Math.max(rawMs, 0), 60_000) : 8000;

  await new Promise((resolve) => setTimeout(resolve, ms));
  res.status(200).json({ ok: true, waitedMs: ms });
});

debugRouter.get("/boom", () => {
  throw new Error("Boom! Intentional debug error");
});
