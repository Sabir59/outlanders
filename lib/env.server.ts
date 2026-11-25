import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

/** Server-only settings, validated once so a missing variable fails at start-up. */
export const serverEnv = serverEnvSchema.parse(process.env);
