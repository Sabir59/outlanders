import "server-only";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env.server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createToken } from "@/lib/session-token";

/** Sets the owner's signed session cookie. Server-only: called from the sign-in route handler. */
export async function createSession() {
  if (!serverEnv.SESSION_SECRET) throw new Error("SESSION_SECRET is not set");
  (await cookies()).set(SESSION_COOKIE, createToken(serverEnv.SESSION_SECRET, Date.now()), {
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
