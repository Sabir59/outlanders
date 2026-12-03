import { NextResponse } from "next/server";
import { emailSignupSchema } from "@/features/updates/schemas/email-signup.schema";
import type { EmailSignupResponse } from "@/features/updates/types";
import { fieldErrorsFrom, type ApiErrorBody } from "@/lib/api-error";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";
import { saveEmailSignup } from "@/lib/server/submissions";

const LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 };

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status });
}

/** POST /api/updates — email signups for the weekly schedule and the healthy-range launch. Idempotent per email + list. */
export async function POST(request: Request) {
  const limited = rateLimit(clientKey(request, "updates"), LIMIT);
  if (!limited.ok) return fail(429, "Too many signups from this connection. Please try again in a few minutes.");

  const body: unknown = await request.json().catch(() => null);
  const parsed = emailSignupSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFrom(parsed.error);
    if (fieldErrors.website) return NextResponse.json<EmailSignupResponse>({ ok: true, alreadySubscribed: false });
    return fail(400, "Please check your email address.", fieldErrors);
  }

  const { email, list } = parsed.data;
  const { created } = await saveEmailSignup(email, list);
  return NextResponse.json<EmailSignupResponse>({ ok: true, alreadySubscribed: !created });
}
