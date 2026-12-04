import { Queue } from "bullmq";
import IORedis from "ioredis";
import { config } from "./config";
import { logger } from "./logger";

export const NOTES_QUEUE_NAME = "notes";
export const COMPUTE_STATS_JOB = "compute-stats";

export interface ComputeStatsPayload {
  noteId: number;
}

export const redis = new IORedis(config.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redis.on("error", (err) => {
  logger.warn({ err }, "Redis connection error");
});

export const notesQueue = new Queue<ComputeStatsPayload>(NOTES_QUEUE_NAME, {
  connection: redis,
});
