import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-token";

/**
 * Optimistic only: no cookie → the sign-in page, before the editor renders. The signature is checked by
 * `verifySession()` in the editor page and the save API, where it counts.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const signIn = new URL("/sign-in", request.url);
  // Keep the query, so /edit?page=store comes back to the Store page after sign-in.
  signIn.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: ["/edit", "/edit/:path*", "/admin", "/admin/:path*"],
};
