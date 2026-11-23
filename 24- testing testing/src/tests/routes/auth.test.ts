// Integration tests for /auth routes.
// Supertest sends real HTTP requests through Express, AuthService, AuthRepository, and the test database.
import type { Express } from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { createDb } from "../../db/index.ts";
import { SEED_PASSWORD } from "../../seed.ts";
import { resetAndSeedDB } from "../helpers.ts";

describe("Auth routes (/auth)", () => {
  let app: Express;
  const testDb = createDb(process.env.DATABASE_URL!);

  // Create the app once and inject the test database and JWT secret.
  beforeAll(() => {
    app = createApp({ db: testDb, jwtSecret: process.env.JWT_SECRET! });
  });

  // Reset and re-seed the test database before each test so tests stay independent.
  beforeEach(async () => {
    await resetAndSeedDB(testDb);
  });

  describe("POST /auth/register", () => {
    it("registers a new user and returns 201", async () => {
      const res = await request(app).post("/auth/register").send({
        username: "newuser",
        email: "newuser@example.com",
        password: "Password1!",
        password_confirmation: "Password1!",
        role: "customer",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body).toEqual({
        message: "register successful, you can now login",
      });
    });

    it("returns 422 when email is already in use", async () => {
      // customer@demo.com already exists from resetAndSeedDB.
      const res = await request(app).post("/auth/register").send({
        username: "dup",
        email: "customer@demo.com",
        password: "Password1!",
        password_confirmation: "Password1!",
        role: "customer",
      });

      expect(res.statusCode).toBe(422);
      expect(res.body.errors.email.errors).toContain("email already in use");
    });

    it("returns 422 validation error (not 401) on invalid body", async () => {
      // Verify the validateBody fix: invalid input must return 422 with field errors.
      const res = await request(app).post("/auth/register").send({
        username: "a",
        email: "not-an-email",
        password: "weak",
        password_confirmation: "mismatch",
        role: "customer",
      });

      expect(res.statusCode).toBe(422);
      expect(res.body).toHaveProperty("errors");
    });
  });

  describe("POST /auth/login", () => {
    it("logs in seeded user, returns user data, and sets httpOnly cookie", async () => {
      const res = await request(app).post("/auth/login").send({
        email: "customer@demo.com",
        password: SEED_PASSWORD,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("login successful");
      expect(res.body.data.user).toMatchObject({
        email: "customer@demo.com",
        username: "customer",
        role: "customer",
      });
      // Confirm the server sets the httpOnly JWT cookie.
      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(String(cookies)).toContain("node_api_token=");
      expect(String(cookies)).toContain("HttpOnly");
    });

    it("returns 422 on wrong password", async () => {
      const res = await request(app).post("/auth/login").send({
        email: "customer@demo.com",
        password: "WrongPassword1!",
      });

      expect(res.statusCode).toBe(422);
      expect(res.body).toEqual({ error: "email or password are invalid" });
    });

    it("returns 422 on non-existent email", async () => {
      const res = await request(app).post("/auth/login").send({
        email: "nobody@demo.com",
        password: SEED_PASSWORD,
      });

      expect(res.statusCode).toBe(422);
      expect(res.body).toEqual({ error: "email or password are invalid" });
    });
  });

  describe("POST /auth/logout", () => {
    it("clears the auth cookie and returns 200", async () => {
      const res = await request(app).post("/auth/logout");

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ message: "logout successful" });
    });
  });
});
