import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  // The club's WhatsApp number for orders and joining, international format, digits only (e.g. 923001234567).
  // Public by nature: it appears in every wa.me link. Empty = WhatsApp buttons show "not available yet".
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(/^\d{8,15}$/, "Digits only, international format without + (e.g. 923001234567)")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

// On Vercel without NEXT_PUBLIC_SITE_URL: the project's production address (a system variable Vercel exposes at build).
const vercelProduction = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;

// Each NEXT_PUBLIC_ key must be written out in full here, or Next.js can't inline it into the browser bundle.
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || (vercelProduction ? `https://${vercelProduction}` : undefined),
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
});
