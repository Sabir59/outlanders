import "server-only";
import { z } from "zod";

const optional = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .optional();

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PHASE: z.string().optional(),
    /** Everything (pages, catalogue, gallery, uploads, submissions) lives here when DATABASE_URL is empty: local development only. */
    DATA_DIR: z.string().trim().min(1).default(".data"),
    /** Postgres connection string. Empty → the disk store under DATA_DIR (local development only). */
    DATABASE_URL: optional,
    /** The one person who can sign in to the page editor. */
    OWNER_EMAIL: optional.pipe(z.email().transform((email) => email.toLowerCase()).optional()),
    /** The owner's password as typed (simplest: set it in the host's dashboard, which keeps it encrypted). */
    OWNER_PASSWORD: optional,
    /** Or a hash instead (`node scripts/hash-password.mjs "<password>"`): scrypt$N$r$p$salt$hash. Wins over OWNER_PASSWORD. */
    OWNER_PASSWORD_HASH: optional.pipe(z.string().startsWith("scrypt$").optional()),
    /** Optional: signs the owner's session cookie. Unset → derived from the password and database (lib/auth/secret.ts). */
    SESSION_SECRET: optional.pipe(z.string().min(32).optional()),
  })
  .superRefine((env, context) => {
    // `next build` runs as production without the server's secrets; the running server must have them.
    if (env.NODE_ENV !== "production" || env.NEXT_PHASE === "phase-production-build") return;
    for (const key of ["DATABASE_URL", "OWNER_EMAIL"] as const) {
      if (!env[key]) context.addIssue({ code: "custom", path: [key], message: `${key} is required in production` });
    }
    if (!env.OWNER_PASSWORD && !env.OWNER_PASSWORD_HASH) {
      context.addIssue({ code: "custom", path: ["OWNER_PASSWORD"], message: "OWNER_PASSWORD is required in production" });
    }
  });

/** Server-only settings, validated once so a missing variable fails at start-up. */
export const serverEnv = serverEnvSchema.parse(process.env);
