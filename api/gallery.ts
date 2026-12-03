/**
 * Gallery network layer (/admin › Gallery).
 *
 * saveGallery → PUT /api/gallery (owner session cookie; validates and stores the whole ordered list, refreshes the site)
 * Real endpoint, no mock: storage is Postgres, or the disk store in local development.
 */
import type { GalleryInput } from "@/lib/gallery";
import { ApiError } from "@/lib/api-error";

export async function saveGallery(values: GalleryInput): Promise<{ ok: true; count: number }> {
  const response = await fetch("/api/gallery", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return json as { ok: true; count: number };
}
