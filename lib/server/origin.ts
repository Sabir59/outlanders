import "server-only";

/** Cookie-authenticated mutations accept only same-origin browser requests (UMDA §6.iv). A missing Origin is refused. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
