import { drizzle } from "drizzle-orm/node-postgres";
import { safeEnv } from "../lib/env.ts";

export function createDb(connectionString: string) {
  return drizzle(connectionString);
}

export type AppDatabase = ReturnType<typeof createDb>;

export const db = createDb(safeEnv.DATABASE_URL);
