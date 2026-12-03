import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { saveCatalogueSchema } from "@/lib/catalogue";
import { CATALOGUE_TAG, saveCatalogueItem } from "@/lib/server/catalogue";
import { isSameOrigin } from "@/lib/server/origin";

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/catalogue — save an activity or product from /admin: owner session → same origin → the shared record
 * schema → create or update by code → expire the catalogue cache so the site shows it on the next load.
 */
export async function POST(request: Request) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to save.");
  if (!isSameOrigin(request)) return fail(403, "Save from the admin.");

  const body: unknown = await request.json().catch(() => null);
  const parsed = saveCatalogueSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    // Issues inside `item` map onto the form's own field names (`title`, `images`, …).
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] === "item" ? (issue.path[1] ?? "form") : (issue.path[0] ?? "form"));
      fieldErrors[key] ??= issue.message;
    }
    return fail(400, "Please check the highlighted fields.", fieldErrors);
  }

  const result = await saveCatalogueItem(parsed.data);
  if (!result.ok) return fail(result.status, result.message, result.field ? { [result.field]: result.message } : undefined);

  // Expire now, not stale-while-revalidate: the owner expects to see the change on the next load.
  revalidateTag(CATALOGUE_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, code: parsed.data.item.code }, { headers: { "Cache-Control": "no-store" } });
}
