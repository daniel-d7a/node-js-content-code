import { Router } from "express";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/client";
import { notes } from "../db/schema";
import { requireAuth } from "../middleware/auth";
import { notesQueue, COMPUTE_STATS_JOB } from "../queue";

const noteBodySchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title must be at most 200 characters"),
  body: z.string().max(10_000, "Body must be at most 10,000 characters").default(""),
});

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const notesLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

function parseNoteId(rawId: string | string[] | undefined): number | null {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export const notesRouter = Router();

notesRouter.use(notesLimiter);
notesRouter.use(requireAuth);

notesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = noteBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
      return;
    }

    const [created] = await db
      .insert(notes)
      .values({
        title: parsed.data.title,
        body: parsed.data.body,
      })
      .returning();

    await notesQueue.add(COMPUTE_STATS_JOB, { noteId: created.id });

    res.status(201).json(created);
  })
);

notesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query parameters", details: parsed.error.flatten() });
      return;
    }

    const { limit, offset } = parsed.data;
    const rows = await db
      .select()
      .from(notes)
      .orderBy(desc(notes.id))
      .limit(limit)
      .offset(offset);

    res.status(200).json({ notes: rows, limit, offset });
  })
);

notesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parseNoteId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid note id" });
      return;
    }

    const [note] = await db.select().from(notes).where(eq(notes.id, id));
    if (!note) {
      res.status(404).json({ error: "Note not found" });
      return;
    }

    res.status(200).json(note);
  })
);

notesRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parseNoteId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid note id" });
      return;
    }

    const parsed = noteBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
      return;
    }

    const [updated] = await db
      .update(notes)
      .set({
        title: parsed.data.title,
        body: parsed.data.body,
        updatedAt: new Date(),
      })
      .where(eq(notes.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Note not found" });
      return;
    }

    await notesQueue.add(COMPUTE_STATS_JOB, { noteId: updated.id });

    res.status(200).json(updated);
  })
);

notesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parseNoteId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid note id" });
      return;
    }

    const [deleted] = await db
      .delete(notes)
      .where(eq(notes.id, id))
      .returning({ id: notes.id });

    if (!deleted) {
      res.status(404).json({ error: "Note not found" });
      return;
    }

    res.status(204).send();
  })
);
