import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { gallerySchema } from "@/lib/gallery";
import { GALLERY_TAG, saveGallery } from "@/lib/server/gallery";
import { isSameOrigin } from "@/lib/server/origin";

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status, headers: { "Cache-Control": "no-store" } });
}

/** PUT /api/gallery — save the whole gallery from /admin: owner session → same origin → schema → store → expire the cache. */
export async function PUT(request: Request) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to save.");
  if (!isSameOrigin(request)) return fail(403, "Save from the admin.");

  const parsed = gallerySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    // "moments.3.image": the form's own field names.
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".") || "form"] ??= issue.message;
    return fail(400, "Please check the highlighted photos.", fieldErrors);
  }

  await saveGallery(parsed.data.moments);
  revalidateTag(GALLERY_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, count: parsed.data.moments.length }, { headers: { "Cache-Control": "no-store" } });
}
