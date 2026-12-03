import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The session cookie's value: `payload.signature`, both base64url, HMAC-SHA256 with SESSION_SECRET.
 * Pure (no Next, env or server-only imports) so the proxy, `lib/auth/` and the tests share it.
 */

export const SESSION_COOKIE = "outlanders_session";
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export type SessionPayload = { sub: "owner"; exp: number };

function sign(body: string, secret: string) {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function createToken(secret: string, nowMs: number): string {
  const payload: SessionPayload = { sub: "owner", exp: Math.floor(nowMs / 1000) + SESSION_MAX_AGE_SECONDS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** The payload when the signature matches and it hasn't expired; otherwise null. */
export function readToken(token: string | undefined, secret: string, nowMs: number): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    return payload.sub === "owner" && payload.exp * 1000 > nowMs ? payload : null;
  } catch {
    return null;
  }
}
