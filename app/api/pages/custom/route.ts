import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { newPageSchema } from "@/features/page-builder/schemas/custom-page.schema";
import { fieldErrorsFrom, type ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { CUSTOM_PAGES_TAG, createCustomPage } from "@/lib/server/custom-pages";
import { isSameOrigin } from "@/lib/server/origin";

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/pages/custom — make a page from the editor's Pages menu: owner session → same origin → title, address and
 * description → reserve the address. The page goes live on its first publish.
 */
export async function POST(request: Request) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to make a page.");
  if (!isSameOrigin(request)) return fail(403, "Make pages from the editor.");

  const body: unknown = await request.json().catch(() => null);
  const parsed = newPageSchema.safeParse(body);
  if (!parsed.success) return fail(400, "Please check the highlighted fields.", fieldErrorsFrom(parsed.error));

  if (!(await createCustomPage(parsed.data))) {
    const message = "You already have a page at that address. Choose another.";
    return fail(409, message, { slug: message });
  }

  revalidateTag(CUSTOM_PAGES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, slug: parsed.data.slug }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
