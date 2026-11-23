// Vitest runs this file once before the full test suite starts.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

const TEST_DB_NAME = "ecommerce_orm_vitest";
const ADMIN_DATABASE_URL =
  "postgresql://postgres:password@localhost:5432/postgres";
const TEST_DATABASE_URL = `postgresql://postgres:password@localhost:5432/${TEST_DB_NAME}`;

export default async function globalSetup() {
  // 1. Connect to the default postgres database to check if the test database exists.
  const client = new Client({ connectionString: ADMIN_DATABASE_URL });
  await client.connect();

  try {
    // 2. Create the test database if it does not exist yet.
    const res = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [TEST_DB_NAME],
    );
    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE "${TEST_DB_NAME}"`);
    }
  } finally {
    // 3. Close the admin connection.
    await client.end();
  }

  // 4. Run all Drizzle SQL migrations on the test database so every table exists.
  const db = drizzle(TEST_DATABASE_URL);
  await migrate(db, {
    migrationsFolder: "./src/drizzle",
  });
}
