import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { pageTag } from "@/features/page-builder/lib/load-page";
import { customSlugSchema } from "@/features/page-builder/schemas/custom-page.schema";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { CUSTOM_PAGES_TAG, customPageKey, deleteCustomPage } from "@/lib/server/custom-pages";
import { isSameOrigin } from "@/lib/server/origin";

function fail(status: number, message: string) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message }, { status, headers: { "Cache-Control": "no-store" } });
}

/** DELETE /api/pages/custom/:slug — delete a page the owner made, and its saved blocks; its address stops answering. */
export async function DELETE(request: Request, context: RouteContext<"/api/pages/custom/[slug]">) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to delete a page.");
  if (!isSameOrigin(request)) return fail(403, "Delete pages from the editor.");

  const slug = customSlugSchema.safeParse((await context.params).slug);
  if (!slug.success || !(await deleteCustomPage(slug.data))) return fail(404, "That page was already deleted.");

  revalidateTag(CUSTOM_PAGES_TAG, { expire: 0 });
  revalidateTag(pageTag(customPageKey(slug.data)), { expire: 0 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
