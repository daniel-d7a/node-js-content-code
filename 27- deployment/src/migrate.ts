import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { config } from "./config";
import { logger } from "./logger";

async function runMigrations(): Promise<void> {
  const pool = new Pool({
    connectionString: config.DATABASE_URL,
    max: 1,
  });

  try {
    logger.info("Running database migrations...");
    const db = drizzle(pool);
    await migrate(db, { migrationsFolder: "./drizzle" });
    logger.info("Database migrations completed successfully");
    await pool.end();
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Database migration failed");
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

void runMigrations();
