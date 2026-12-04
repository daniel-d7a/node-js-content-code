import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production"]),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    REDIS_URL: z.string().min(1, "REDIS_URL is required"),
    API_TOKEN: z.string().min(16, "API_TOKEN must be at least 16 characters"),
    CORS_ORIGIN: z.string().optional(),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace"])
      .default("info"),
    ENABLE_DEBUG_ROUTES: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production" && data.CORS_ORIGIN === "*") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["CORS_ORIGIN"],
        message: "CORS_ORIGIN must never be '*' in production",
      });
    }
  });

export type Config = z.infer<typeof envSchema>;

export function parseConfig(env: NodeJS.ProcessEnv) {
  return envSchema.safeParse(env);
}

const parsed = parseConfig(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment configuration:");
  for (const issue of parsed.error.issues) {
    const path = issue.path.join(".") || "(root)";
    console.error(`  - ${path}: ${issue.message}`);
  }
  process.exit(1);
}

export const config: Config = parsed.data;
