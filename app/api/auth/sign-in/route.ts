import { NextResponse } from "next/server";
import { signInSchema } from "@/features/auth/schemas/sign-in.schema";
import { fieldErrorsFrom, type ApiErrorBody } from "@/lib/api-error";
import { checkOwnerCredentials } from "@/lib/auth/dal";
import { createSession } from "@/lib/auth/session";
import { isSameOrigin } from "@/lib/server/origin";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";

const LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
const WRONG = "That email and password don’t match.";

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status, headers: { "Cache-Control": "no-store" } });
}

/** POST /api/auth/sign-in — the page editor's single owner. One generic error for any mismatch; rate-limited per address. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "Sign in from the site’s own page.");
  const limited = rateLimit(clientKey(request, "sign-in"), LIMIT);
  if (!limited.ok) return fail(429, "Too many attempts. Please wait 15 minutes and try again.");

  const body: unknown = await request.json().catch(() => null);
  const parsed = signInSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFrom(parsed.error);
    if (fieldErrors.website) return fail(401, WRONG);
    return fail(400, "Please check the highlighted fields.", fieldErrors);
  }

  if (!(await checkOwnerCredentials(parsed.data.email, parsed.data.password))) return fail(401, WRONG);

  await createSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
