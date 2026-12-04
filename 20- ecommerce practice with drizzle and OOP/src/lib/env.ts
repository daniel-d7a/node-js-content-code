import z from "zod";

process.loadEnvFile();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  PORT: z.coerce.number().default(3000),
});

export const safeEnv = envSchema.parse(process.env);
