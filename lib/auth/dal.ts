import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { serverEnv } from "@/lib/env.server";
import { verifyPassword } from "./password";
import { sessionSecret } from "./secret";
import { SESSION_COOKIE, readToken } from "@/lib/session-token";

export type OwnerSession = { role: "owner" };

/**
 * The real check, made where private data is read or written (editor page, save API). Memoised per request.
 * The proxy's redirect is only a convenience.
 */
export const verifySession = cache(async (): Promise<OwnerSession | null> => {
  const secret = sessionSecret();
  if (!secret) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Expiry is checked against the clock, so this must run per request, never in a prefetch.
  await connection();
  return readToken(token, secret, Date.now()) ? { role: "owner" } : null;
});

/** Compares two strings in constant time (via fixed-length digests, so lengths don't leak either). */
function sameText(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** True only for the configured owner. Unset credentials mean nobody can sign in. */
export async function checkOwnerCredentials(email: string, password: string) {
  const { OWNER_EMAIL, OWNER_PASSWORD, OWNER_PASSWORD_HASH } = serverEnv;
  if (!OWNER_EMAIL || (!OWNER_PASSWORD && !OWNER_PASSWORD_HASH)) return false;
  // Always check the password so a wrong email and a wrong password take the same time.
  const passwordMatches = OWNER_PASSWORD_HASH ? await verifyPassword(password, OWNER_PASSWORD_HASH) : sameText(password, OWNER_PASSWORD!);
  return passwordMatches && email === OWNER_EMAIL;
}
