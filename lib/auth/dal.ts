import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { serverEnv } from "@/lib/env.server";
import { verifyPassword } from "./password";
import { SESSION_COOKIE, readToken } from "@/lib/session-token";

export type OwnerSession = { role: "owner" };

/**
 * The real check, made where private data is read or written (editor page, save API). Memoised per request.
 * The proxy's redirect is only a convenience.
 */
export const verifySession = cache(async (): Promise<OwnerSession | null> => {
  if (!serverEnv.SESSION_SECRET) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Expiry is checked against the clock, so this must run per request, never in a prefetch.
  await connection();
  return readToken(token, serverEnv.SESSION_SECRET, Date.now()) ? { role: "owner" } : null;
});

/** True only for the configured owner. Unset credentials mean nobody can sign in. */
export async function checkOwnerCredentials(email: string, password: string) {
  const { OWNER_EMAIL, OWNER_PASSWORD_HASH } = serverEnv;
  if (!OWNER_EMAIL || !OWNER_PASSWORD_HASH) return false;
  // Always run the hash so a wrong email and a wrong password take the same time.
  const passwordMatches = await verifyPassword(password, OWNER_PASSWORD_HASH);
  return passwordMatches && email === OWNER_EMAIL;
}
