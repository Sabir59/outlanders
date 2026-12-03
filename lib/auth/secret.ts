import "server-only";
import { createHmac } from "node:crypto";
import { serverEnv } from "@/lib/env.server";

/**
 * The key that signs the owner's session cookie: SESSION_SECRET when set, otherwise derived from the owner's password
 * and the database address. Both are secrets the server already holds, so there's one less value to set up, and
 * changing the password signs everyone out. Null when no password is set (nobody can sign in then anyway).
 */
export function sessionSecret(): string | null {
  if (serverEnv.SESSION_SECRET) return serverEnv.SESSION_SECRET;
  const password = serverEnv.OWNER_PASSWORD_HASH ?? serverEnv.OWNER_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", password).update(`outlanders-session:${serverEnv.OWNER_EMAIL ?? ""}:${serverEnv.DATABASE_URL ?? ""}`).digest("base64url");
}
