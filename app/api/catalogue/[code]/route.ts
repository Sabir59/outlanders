import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { codeSchema } from "@/lib/catalogue";
import { CATALOGUE_TAG, deleteCatalogueItem } from "@/lib/server/catalogue";
import { isSameOrigin } from "@/lib/server/origin";

function fail(status: number, message: string) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * DELETE /api/catalogue/:code — remove a hike, trip or product for good (owner session → same origin). Page blocks
 * that pointed at the code render nothing on the site from the next load.
 */
export async function DELETE(request: Request, context: RouteContext<"/api/catalogue/[code]">) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to delete.");
  if (!isSameOrigin(request)) return fail(403, "Delete from the admin.");

  const code = codeSchema.safeParse((await context.params).code);
  if (!code.success || !(await deleteCatalogueItem(code.data))) return fail(404, "That item was already deleted.");

  revalidateTag(CATALOGUE_TAG, { expire: 0 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
