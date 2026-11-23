import { eq } from "drizzle-orm";
import type { AppDatabase } from "../db/index.ts";
import { users } from "../db/schema.ts";

export type UserRecord = typeof users.$inferSelect;
export type NewUserRecord = typeof users.$inferInsert;

export interface IAuthRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  createUser(data: NewUserRecord): Promise<UserRecord>;
}

export class AuthRepository implements IAuthRepository {
  constructor(private db: AppDatabase) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user ?? null;
  }

  async createUser(data: NewUserRecord): Promise<UserRecord> {
    const [created] = await this.db.insert(users).values(data).returning();
    if (!created) {
      throw new Error("Failed to create user");
    }
    return created;
  }
}
