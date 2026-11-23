import z from "zod";

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  try {
    process.loadEnvFile();
  } catch {
    // Allow running without a .env file when env vars are injected (e.g., tests)
  }
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  PORT: z.coerce.number().default(3000),
});

export const safeEnv = envSchema.parse(process.env);
