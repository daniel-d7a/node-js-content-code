import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import { eq } from "drizzle-orm";
import { config } from "./config";
import { logger } from "./logger";
import { db, pool } from "./db/client";
import { notes } from "./db/schema";
import {
  NOTES_QUEUE_NAME,
  COMPUTE_STATS_JOB,
  type ComputeStatsPayload,
} from "./queue";
import { computeNoteStats } from "./stats";

const workerConnection = new IORedis(config.REDIS_URL, {
  maxRetriesPerRequest: null,
});

workerConnection.on("error", (err) => {
  logger.warn({ err }, "Worker Redis connection error");
});

async function processJob(job: Job<ComputeStatsPayload>): Promise<void> {
  if (job.name !== COMPUTE_STATS_JOB) {
    logger.warn({ jobId: job.id, name: job.name }, "Unknown job name, skipping");
    return;
  }

  const { noteId } = job.data;
  const [note] = await db.select().from(notes).where(eq(notes.id, noteId));

  if (!note) {
    logger.warn({ jobId: job.id, noteId }, "Note not found for stats computation");
    return;
  }

  const { wordCount, readingMinutes } = computeNoteStats(note.body);

  await db
    .update(notes)
    .set({
      wordCount,
      readingMinutes,
      updatedAt: new Date(),
    })
    .where(eq(notes.id, noteId));
}

const worker = new Worker<ComputeStatsPayload>(NOTES_QUEUE_NAME, processJob, {
  connection: workerConnection,
  concurrency: 5,
});

worker.on("active", (job) => {
  logger.info({ jobId: job.id, noteId: job.data.noteId }, "Job started");
});

worker.on("completed", (job) => {
  logger.info({ jobId: job.id, noteId: job.data.noteId }, "Job completed");
});

worker.on("failed", (job, err) => {
  logger.error({ jobId: job?.id, err }, "Job failed");
});

logger.info({ queue: NOTES_QUEUE_NAME, concurrency: 5 }, "Worker started");

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  logger.info({ signal }, "Worker shutting down");

  try {
    await worker.close();
    await workerConnection.quit();
    await pool.end();
    logger.info("Worker graceful shutdown complete");
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Error during worker shutdown");
    process.exit(1);
  }
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
