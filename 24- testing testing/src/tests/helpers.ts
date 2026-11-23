import { sql } from "drizzle-orm";
import type { Express } from "express";
import request from "supertest";
import type { AppDatabase } from "../db/index.ts";
import { SEED_PASSWORD, seedDatabase } from "../seed.ts";

// Remove all rows from every table and reset auto-increment IDs to 1.
export async function clearDB(database: AppDatabase) {
  await database.execute(
    sql`TRUNCATE TABLE order_product, orders, cart_product, carts, products, users RESTART IDENTITY CASCADE`,
  );
}

// Clear the test database, then insert the fixed seed users and products.
export async function resetAndSeedDB(database: AppDatabase) {
  await clearDB(database);
  return await seedDatabase(database);
}

// Log in a user and return the Set-Cookie header array for authenticated requests.
export async function getAuthCookie(
  app: Express,
  email: string,
  password = SEED_PASSWORD,
): Promise<string[]> {
  const res = await request(app).post("/auth/login").send({ email, password });
  const cookies = res.headers["set-cookie"];
  if (!cookies) {
    throw new Error(`Failed to login as ${email}`);
  }
  return Array.isArray(cookies) ? cookies : [cookies];
}
