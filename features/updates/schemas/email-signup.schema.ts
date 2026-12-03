import { z } from "zod";
import { emailField, honeypotField } from "@/lib/validation";

/** The two email lists the design offers: the Monday schedule (H01 How to join) and the healthy-range launch (Store › Coming soon). */
export const EMAIL_LISTS = ["weekly-schedule", "healthy-range"] as const;

export const emailSignupSchema = z.object({
  email: emailField,
  list: z.enum(EMAIL_LISTS),
  website: honeypotField,
});

export type EmailSignupValues = z.input<typeof emailSignupSchema>;
export type EmailSignup = z.output<typeof emailSignupSchema>;
