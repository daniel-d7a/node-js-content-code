import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UnprocessableError, ValidationError } from "../lib/errors.ts";
import type { IAuthRepository } from "../repositories/auth.repository.ts";

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
  role: "merchant" | "customer";
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = {
  token: string;
  user: {
    id: number;
    email: string;
    username: string;
    role: "merchant" | "customer" | null;
  };
};

export interface IAuthService {
  register(input: RegisterInput): Promise<void>;
  login(input: LoginInput): Promise<LoginResult>;
}

export class AuthService implements IAuthService {
  constructor(
    private authRepository: IAuthRepository,
    private jwtSecret: string,
  ) {}

  async register(input: RegisterInput): Promise<void> {
    const existing = await this.authRepository.findByEmail(input.email);
    if (existing) {
      throw new ValidationError({
        email: { errors: ["email already in use"] },
      });
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    await this.authRepository.createUser({
      username: input.username,
      email: input.email,
      password_hash: passwordHash,
      role: input.role,
    });
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const existingUser = await this.authRepository.findByEmail(input.email);
    if (!existingUser) {
      throw new UnprocessableError("email or password are invalid");
    }

    const isValid = await bcrypt.compare(
      input.password,
      existingUser.password_hash,
    );
    if (!isValid) {
      throw new UnprocessableError("email or password are invalid");
    }

    const user = {
      id: existingUser.id,
      email: existingUser.email,
      username: existingUser.username,
      role: existingUser.role,
    };

    const token = jwt.sign(user, this.jwtSecret);

    return { token, user };
  }
}
