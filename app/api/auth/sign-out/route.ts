import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@/lib/api-error";
import { deleteSession } from "@/lib/auth/session";
import { isSameOrigin } from "@/lib/server/origin";

/** POST /api/auth/sign-out — clears the owner's session cookie. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json<ApiErrorBody>({ ok: false, message: "Not allowed." }, { status: 403 });
  await deleteSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
