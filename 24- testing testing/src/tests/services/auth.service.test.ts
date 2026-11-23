// Unit tests for AuthService.
// These tests use a mock repository, so they do not need a real database.
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnprocessableError, ValidationError } from "../../lib/errors.ts";
import type { IAuthRepository } from "../../repositories/auth.repository.ts";
import { AuthService } from "../../services/auth.service.ts";

describe("AuthService", () => {
  let mockAuthRepo: IAuthRepository;
  let authService: AuthService;
  const jwtSecret = "unit-test-secret";

  // Create fresh mock functions before each test so tests do not affect each other.
  beforeEach(() => {
    mockAuthRepo = {
      findByEmail: vi.fn(),
      createUser: vi.fn(),
    };
    // Inject the mock repository and test secret into AuthService.
    authService = new AuthService(mockAuthRepo, jwtSecret);
  });

  describe("register", () => {
    it("creates user with hashed password when email is unused", async () => {
      // Arrange: simulate an unused email and a successful user insert.
      vi.mocked(mockAuthRepo.findByEmail).mockResolvedValue(null);
      vi.mocked(mockAuthRepo.createUser).mockResolvedValue({
        id: 1,
        username: "alice",
        email: "alice@example.com",
        password_hash: "hashed",
        role: "customer",
      });

      // Act: call register on the service.
      await authService.register({
        username: "alice",
        email: "alice@example.com",
        password: "Password1!",
        role: "customer",
      });

      // Assert: confirm the service checks email uniqueness and hashes the password.
      expect(mockAuthRepo.findByEmail).toHaveBeenCalledWith("alice@example.com");
      expect(mockAuthRepo.createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          username: "alice",
          email: "alice@example.com",
          role: "customer",
        }),
      );
      const createdArg = vi.mocked(mockAuthRepo.createUser).mock.calls[0]?.[0];
      expect(createdArg?.password_hash).not.toBe("Password1!");
    });

    it("throws ValidationError when email is already in use", async () => {
      // Arrange: simulate an existing user with the same email.
      vi.mocked(mockAuthRepo.findByEmail).mockResolvedValue({
        id: 1,
        username: "alice",
        email: "alice@example.com",
        password_hash: "hashed",
        role: "customer",
      });

      // Act & Assert: register must fail with ValidationError and must not insert a user.
      await expect(
        authService.register({
          username: "alice",
          email: "alice@example.com",
          password: "Password1!",
          role: "customer",
        }),
      ).rejects.toThrow(ValidationError);

      expect(mockAuthRepo.createUser).not.toHaveBeenCalled();
    });
  });

  describe("login", () => {
    it("returns signed JWT token and user payload on valid credentials", async () => {
      // Arrange: create a real bcrypt hash so bcrypt.compare succeeds.
      const passwordHash = await bcrypt.hash("Password1!", 10);
      vi.mocked(mockAuthRepo.findByEmail).mockResolvedValue({
        id: 7,
        username: "alice",
        email: "alice@example.com",
        password_hash: passwordHash,
        role: "customer",
      });

      // Act: call login with valid credentials.
      const result = await authService.login({
        email: "alice@example.com",
        password: "Password1!",
      });

      // Assert: verify returned user data and decode the JWT token with jwtSecret.
      expect(result.user).toEqual({
        id: 7,
        email: "alice@example.com",
        username: "alice",
        role: "customer",
      });
      const decoded = jwt.verify(result.token, jwtSecret) as Record<
        string,
        unknown
      >;
      expect(decoded.id).toBe(7);
      expect(decoded.email).toBe("alice@example.com");
    });

    it("throws UnprocessableError when user does not exist", async () => {
      vi.mocked(mockAuthRepo.findByEmail).mockResolvedValue(null);

      await expect(
        authService.login({
          email: "missing@example.com",
          password: "Password1!",
        }),
      ).rejects.toThrow(UnprocessableError);
    });

    it("throws UnprocessableError when password does not match", async () => {
      const passwordHash = await bcrypt.hash("Password1!", 10);
      vi.mocked(mockAuthRepo.findByEmail).mockResolvedValue({
        id: 7,
        username: "alice",
        email: "alice@example.com",
        password_hash: passwordHash,
        role: "customer",
      });

      await expect(
        authService.login({
          email: "alice@example.com",
          password: "WrongPassword1!",
        }),
      ).rejects.toThrow(UnprocessableError);
    });
  });
});
