import "server-only";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env.server";
import { sessionSecret } from "./secret";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createToken } from "@/lib/session-token";

/** Sets the owner's signed session cookie. Server-only: called from the sign-in route handler. */
export async function createSession() {
  const secret = sessionSecret();
  if (!secret) throw new Error("OWNER_PASSWORD is not set");
  (await cookies()).set(SESSION_COOKIE, createToken(secret, Date.now()), {
    httpOnly: true,
    secure: serverEnv.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
