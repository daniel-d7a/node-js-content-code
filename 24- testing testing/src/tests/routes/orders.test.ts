// Integration tests for /api/orders routes.
// Order routes require a logged-in user with the customer role.
import type { Express } from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { createDb } from "../../db/index.ts";
import { getAuthCookie, resetAndSeedDB } from "../helpers.ts";

describe("Orders routes (/api/orders)", () => {
  let app: Express;
  const testDb = createDb(process.env.DATABASE_URL!);
  let seededProducts: {
    id: number;
    name: string;
    description: string | null;
    price: number | null;
    image: string | null;
  }[];

  beforeAll(() => {
    app = createApp({ db: testDb, jwtSecret: process.env.JWT_SECRET! });
  });

  beforeEach(async () => {
    const seeded = await resetAndSeedDB(testDb);
    seededProducts = seeded.products;
  });

  it("returns 401 when unauthenticated and 403 for merchant", async () => {
    const unauth = await request(app).get("/api/orders");
    expect(unauth.statusCode).toBe(401);

    const merchantCookie = await getAuthCookie(app, "merchant@demo.com");
    const forbidden = await request(app)
      .get("/api/orders")
      .set("Cookie", merchantCookie);
    expect(forbidden.statusCode).toBe(403);
  });

  it("POST /api/orders/checkout returns 422 when cart is empty", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");

    const res = await request(app)
      .post("/api/orders/checkout")
      .set("Cookie", cookie);

    expect(res.statusCode).toBe(422);
    expect(res.body).toEqual({ error: "cart is empty" });
  });

  it("POST /api/orders/checkout creates order, clears cart, and GET /api/orders lists it", async () => {
    const cookie = await getAuthCookie(app, "customer@demo.com");
    const p1 = seededProducts[0]!;
    const p2 = seededProducts[1]!;

    // Build a cart scenario with two different seeded products.
    await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...p1, quantity: 2 });

    await request(app)
      .post("/api/cart")
      .set("Cookie", cookie)
      .send({ ...p2, quantity: 1 });

    const expectedTotal = Number(
      ((p1.price ?? 0) * 2 + (p2.price ?? 0)).toFixed(2),
    );

    // Checkout converts the cart into a pending order.
    const checkoutRes = await request(app)
      .post("/api/orders/checkout")
      .set("Cookie", cookie);

    expect(checkoutRes.statusCode).toBe(201);
    expect(checkoutRes.body.message).toBe("order placed successfully");
    expect(checkoutRes.body.data.total).toBe(expectedTotal);
    expect(checkoutRes.body.data.products).toHaveLength(2);
    expect(checkoutRes.body.data.status).toBe("pending");

    // Verify checkout cleared the customer cart.
    const cartRes = await request(app).get("/api/cart").set("Cookie", cookie);
    expect(cartRes.body.data.products).toHaveLength(0);

    // Verify GET /api/orders returns the new order with its products and total.
    const ordersRes = await request(app)
      .get("/api/orders")
      .set("Cookie", cookie);
    expect(ordersRes.statusCode).toBe(200);
    expect(ordersRes.body.data).toHaveLength(1);
    expect(ordersRes.body.data[0].total).toBe(expectedTotal);
    expect(ordersRes.body.data[0].products).toHaveLength(2);
  });
});
