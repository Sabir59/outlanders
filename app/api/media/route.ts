import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, STORED_UPLOAD_TYPES, type UploadType } from "@/features/page-builder/blocks/media";
import type { ApiErrorBody } from "@/lib/api-error";
import { verifySession } from "@/lib/auth/dal";
import { listMedia, matchesSignature, saveMedia } from "@/lib/server/media";
import { isSameOrigin } from "@/lib/server/origin";

const noStore = { "Cache-Control": "no-store" };

function fail(status: number, message: string) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message }, { status, headers: noStore });
}

/** GET /api/media — the owner's uploaded photos, for the editor's image picker. */
export async function GET() {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again.");
  return NextResponse.json({ items: await listMedia() }, { headers: noStore });
}

/**
 * POST /api/media — upload a photo from the editor or admin: owner session → same origin → type, size and file signature
 * → store. The browser has already made it a WebP ≤ 200 KB (lib/compress-image.ts); anything else is refused.
 */
export async function POST(request: Request) {
  if (!(await verifySession())) return fail(401, "Your session has ended. Sign in again to upload.");
  if (!isSameOrigin(request)) return fail(403, "Upload from the editor.");

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) return fail(400, "Choose a photo to upload.");
  if (!STORED_UPLOAD_TYPES.includes(file.type)) return fail(400, "Upload photos from the editor or admin, which prepare them as WebP.");
  if (file.size > MAX_UPLOAD_BYTES) return fail(400, "That photo is over 200 KB. Upload it from the editor or admin, which shrink it.");

  const bytes = await file.arrayBuffer();
  if (!matchesSignature(new Uint8Array(bytes), file.type as UploadType)) return fail(400, "That file isn’t a valid JPG, PNG or WebP photo.");

  return NextResponse.json({ src: await saveMedia(bytes, file.type as UploadType) }, { status: 201, headers: noStore });
}
