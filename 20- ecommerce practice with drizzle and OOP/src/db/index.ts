import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { safeEnv } from "../lib/env.ts";

process.loadEnvFile();

const pool = new Pool({
  connectionString: safeEnv.DATABASE_URL,
});

// export const db = drizzle({ client: pool });
export const db = drizzle(safeEnv.DATABASE_URL);
