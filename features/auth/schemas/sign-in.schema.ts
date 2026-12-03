import { z } from "zod";
import { emailField, honeypotField } from "@/lib/validation";

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password.").max(200),
  website: honeypotField,
});

export type SignInValues = z.input<typeof signInSchema>;
export type SignIn = z.output<typeof signInSchema>;

/** Only same-site paths survive as the post-sign-in destination; anything else goes to the editor. */
export function safeNextPath(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/edit";
}
