/**
 * Owner login network layer.
 *
 * signIn  → POST /api/auth/sign-in  (sets the httpOnly session cookie)
 * signOut → POST /api/auth/sign-out (clears it)
 * Real endpoints, no mock: the single-owner credentials live in server env.
 */
import type { SignInValues } from "@/features/auth/schemas/sign-in.schema";
import { ApiError } from "@/lib/api-error";

export async function signIn(values: SignInValues): Promise<{ ok: true }> {
  const response = await fetch("/api/auth/sign-in", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return { ok: true };
}

export async function signOut(): Promise<{ ok: true }> {
  const response = await fetch("/api/auth/sign-out", { method: "POST" });
  if (!response.ok) throw new ApiError(response.status, await response.json().catch(() => null));
  return { ok: true };
}
