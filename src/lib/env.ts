import "server-only";
import { z } from "zod";

const DEV_FALLBACK_AUTH_SECRET =
  "dev-only-better-auth-secret-change-in-production-32chars";

const serverEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    DATABASE_URL: z
      .string()
      .min(1, "DATABASE_URL is required")
      .refine(
        (val) => val.startsWith("mysql://") || val.startsWith("mariadb://"),
        "DATABASE_URL must be a valid mysql:// or mariadb:// connection string",
      ),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, "BETTER_AUTH_SECRET must be at least 32 characters")
      .default(DEV_FALLBACK_AUTH_SECRET),
    BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
    EMAIL_USER: z.string().email().optional(),
    EMAIL_APP_PASSWORD: z.string().min(1).optional(),
    EMAIL_FROM: z.string().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
    if (
      data.NODE_ENV === "production" &&
      !isBuildPhase &&
      data.BETTER_AUTH_SECRET === DEV_FALLBACK_AUTH_SECRET
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["BETTER_AUTH_SECRET"],
        message:
          "BETTER_AUTH_SECRET must be explicitly set to a strong secret in production",
      });
    }

    if (data.NODE_ENV !== "test" && !isBuildPhase) {
      if (!data.EMAIL_USER) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["EMAIL_USER"],
          message: "EMAIL_USER is required",
        });
      }
      if (!data.EMAIL_APP_PASSWORD) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["EMAIL_APP_PASSWORD"],
          message: "EMAIL_APP_PASSWORD is required",
        });
      }
    }
  });

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  EMAIL_USER: process.env.EMAIL_USER || undefined,
  EMAIL_APP_PASSWORD: process.env.EMAIL_APP_PASSWORD || undefined,
  EMAIL_FROM: process.env.EMAIL_FROM || undefined,
});
