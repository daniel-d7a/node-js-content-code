// Integration tests for /api/cart routes.
// Cart routes require a logged-in user with the customer role.
import type { Express } from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { createDb } from "../../db/index.ts";
import { getAuthCookie, resetAndSeedDB } from "../helpers.ts";

describe("Cart routes (/api/cart)", () => {
  let app: Express;
  const testDb = createDb(process.env.DATABASE_URL!);
  let seededProduct: {
    id: number;
    name: string;
    description: string | null;
    price: number | null;
    image: string | null;
  };

  beforeAll(() => {
    app = createApp({ db: testDb, jwtSecret: process.env.JWT_SECRET! });
  });

  // Reset the database and keep a reference to the first seeded product.
  beforeEach(async () => {
    const seeded = await resetAndSeedDB(testDb);
    seededProduct = seeded.products[0]!;
  });

  it("returns 401 when unauthenticated", async () => {
    const res = await request(app).get("/api/cart");
    expect(res.statusCode).toBe(401);
  });

  it("returns 403 when authenticated as merchant", async () => {
    const cookie = await getAuthCookie(app, "merchant@demo.com");
    const res = await request(app).get("/api/cart").set("Cookie", cookie);
    expect(res.statusCode).toBe(403);
  });

  it("GET /api/cart returns empty cart initially", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");
    const res = await request(app).get("/api/cart").set("Cookie", cookie);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toMatchObject({
      id: null,
      products: [],
    });
  });

  it("POST /api/cart adds product and increments quantity on repeat add", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");

    // First add: quantity starts at 2.
    const first = await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...seededProduct, quantity: 2 });

    expect(first.statusCode).toBe(201);
    expect(first.body.data.products).toHaveLength(1);
    expect(first.body.data.products[0].quantity).toBe(2);

    // Second add of the same product: quantity increases to 5.
    const second = await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...seededProduct, quantity: 3 });

    expect(second.statusCode).toBe(201);
    expect(second.body.data.products[0].quantity).toBe(5);
  });

  it("POST /api/cart returns 404 when product does not exist", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");

    const res = await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({
        id: 9999,
        name: "Ghost",
        description: "Does not exist",
        price: 10,
        image: "",
        quantity: 1,
      });

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: "product not found" });
  });

  it("PATCH /api/cart/:productId updates quantity and handles errors", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");

    // Add a product to the cart first so we can update it.
    await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...seededProduct, quantity: 1 });

    // Happy path: update quantity to 4.
    const updated = await request(app)
      .patch(`/api/cart/${seededProduct.id}`)
      .set("Cookie", cookie)
      .send({ quantity: 4 });

    expect(updated.statusCode).toBe(200);
    expect(updated.body.data.products[0].quantity).toBe(4);

    // Validation error: quantity must be at least 1.
    const invalidQty = await request(app)
      .patch(`/api/cart/${seededProduct.id}`)
      .set("Cookie", cookie)
      .send({ quantity: 0 });
    expect(invalidQty.statusCode).toBe(422);

    // Not found error: product 9999 is not in the cart.
    const missingProduct = await request(app)
      .patch("/api/cart/9999")
      .set("Cookie", cookie)
      .send({ quantity: 2 });
    expect(missingProduct.statusCode).toBe(404);
  });

  it("DELETE /api/cart/:productId removes product and returns 404 when missing", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");

    await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...seededProduct, quantity: 1 });

    // First delete succeeds.
    const deleted = await request(app)
      .delete(`/api/cart/${seededProduct.id}`)
      .set("Cookie", cookie);

    expect(deleted.statusCode).toBe(200);
    expect(deleted.body).toEqual({ message: "product removed from cart" });

    // Second delete returns 404 because the product is no longer in the cart.
    const missing = await request(app)
      .delete(`/api/cart/${seededProduct.id}`)
      .set("Cookie", cookie);
    expect(missing.statusCode).toBe(404);
  });
});
