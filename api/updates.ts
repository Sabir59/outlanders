/**
 * Email updates network layer.
 *
 * signUpForUpdates → POST /api/updates (this app's route handler; JSON).
 * SWAP → when an email provider is chosen, the route handler forwards to its list API; this file stays the same.
 */
import type { EmailSignupValues } from "@/features/updates/schemas/email-signup.schema";
import type { EmailSignupResponse } from "@/features/updates/types";
import { ApiError } from "@/lib/api-error";

export async function signUpForUpdates(values: EmailSignupValues): Promise<EmailSignupResponse> {
  const response = await fetch("/api/updates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return json as EmailSignupResponse;
}
