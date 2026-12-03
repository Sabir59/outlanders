import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { pageTag } from "@/features/page-builder/lib/load-page";
import { isBuiltInPage } from "@/features/page-builder/schemas/custom-page.schema";
import { publishPageSchema } from "@/features/page-builder/schemas/page-data.schema";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { CUSTOM_PAGES_TAG, customPageKey, readCustomPage } from "@/lib/server/custom-pages";
import { isSameOrigin } from "@/lib/server/origin";
import { writePageData } from "@/lib/server/pages";

function fail(status: number, message: string) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/pages — publish from the page editor: owner session → same origin → the shared schema → a built-in page
 * or one the owner made → write → refresh the page.
 */
export async function POST(request: Request) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to publish.");
  if (!isSameOrigin(request)) return fail(403, "Publish from the editor.");

  const body: unknown = await request.json().catch(() => null);
  const parsed = publishPageSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(400, issue ? `That page can’t be published: ${issue.message}` : "That page can’t be published.");
  }

  const { slug, data } = parsed.data;
  const builtIn = isBuiltInPage(slug);
  if (!builtIn && !(await readCustomPage(slug))) return fail(404, "That page was deleted. Make it again from Pages to publish it.");

  const key = builtIn ? slug : customPageKey(slug);
  await writePageData(key, data);
  // Expire now, not stale-while-revalidate: the owner expects to see the change on the next load.
  revalidateTag(pageTag(key), { expire: 0 });
  // A made page's first publish puts it live, which changes the sitemap's list.
  if (!builtIn) revalidateTag(CUSTOM_PAGES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
