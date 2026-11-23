// Integration tests for /api/products routes.
// Tests public read routes, merchant write routes, role checks, and error responses.
import type { Express } from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { createDb } from "../../db/index.ts";
import { SEED_PRODUCTS } from "../../seed.ts";
import { getAuthCookie, resetAndSeedDB } from "../helpers.ts";

describe("Products routes (/api/products)", () => {
  let app: Express;
  const testDb = createDb(process.env.DATABASE_URL!);

  beforeAll(() => {
    app = createApp({ db: testDb, jwtSecret: process.env.JWT_SECRET! });
  });

  // Reset and seed products before each test.
  beforeEach(async () => {
    await resetAndSeedDB(testDb);
  });

  it("GET /api/products returns all seeded products", async () => {
    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(SEED_PRODUCTS.length);
  });

  it("GET /api/products?search=Keyboard filters products case-insensitively", async () => {
    const res = await request(app).get("/api/products?search=keyboard");

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe("Mechanical Keyboard");
  });

  it("GET /api/products/:id returns a single seeded product", async () => {
    const res = await request(app).get("/api/products/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe(SEED_PRODUCTS[0]!.name);
  });

  it("GET /api/products/:id returns 404 when product does not exist", async () => {
    // Verify the fix for the swallowed catch block in GET /:id.
    const res = await request(app).get("/api/products/9999");

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: "product not found" });
  });

  it("GET /api/products/:id returns 422 on non-numeric id", async () => {
    // Invalid route params must return 422, not a 500 server crash.
    const res = await request(app).get("/api/products/abc");

    expect(res.statusCode).toBe(422);
    expect(res.body).toHaveProperty("errors");
  });

  it("POST /api/products returns 401 when unauthenticated", async () => {
    const res = await request(app).post("/api/products").send({
      name: "New Product",
      description: "Desc",
      price: 10,
    });

    expect(res.statusCode).toBe(401);
  });

  it("POST /api/products returns 403 when authenticated as customer", async () => {
    // Only merchants can create products; customers must get 403 forbidden.
    const cookie = await getAuthCookie(app, "customer@demo.com");

    const res = await request(app)
      .post("/api/products")
      .set("Cookie", cookie)
      .send({
        name: "New Product",
        description: "Desc",
        price: 10,
      });

    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "forbidden" });
  });

  it("POST /api/products creates product when authenticated as merchant", async () => {
    const cookie = await getAuthCookie(app, "merchant@demo.com");

    const res = await request(app)
      .post("/api/products")
      .set("Cookie", cookie)
      .send({
        name: "Desk Mat",
        description: "Large wool desk mat",
        price: 25,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("product created successfully");
    expect(res.body.data.name).toBe("Desk Mat");
  });

  it("PATCH /api/products/:id updates product for merchant and returns 404 for missing id", async () => {
    const cookie = await getAuthCookie(app, "merchant@demo.com");

    const okRes = await request(app)
      .patch("/api/products/1")
      .set("Cookie", cookie)
      .send({ price: 199.99 });

    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.price).toBe(199.99);

    const notFoundRes = await request(app)
      .patch("/api/products/9999")
      .set("Cookie", cookie)
      .send({ price: 199.99 });

    expect(notFoundRes.statusCode).toBe(404);
  });

  it("DELETE /api/products/:id deletes product for merchant and returns 404 for missing id", async () => {
    const cookie = await getAuthCookie(app, "merchant@demo.com");

    const okRes = await request(app)
      .delete("/api/products/1")
      .set("Cookie", cookie);

    expect(okRes.statusCode).toBe(204);

    const notFoundRes = await request(app)
      .delete("/api/products/9999")
      .set("Cookie", cookie);

    expect(notFoundRes.statusCode).toBe(404);
  });
});
