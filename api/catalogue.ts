/**
 * Catalogue network layer (the /admin screens).
 *
 * saveCatalogueItem   → POST   /api/catalogue       (owner session cookie; validates, stores, refreshes the site's catalogue)
 * deleteCatalogueItem → DELETE /api/catalogue/:code (removes an item for good)
 * Real endpoint, no mock: storage is Postgres, or the disk store in local development.
 */
import type { SaveCatalogueInput } from "@/lib/catalogue";
import { ApiError } from "@/lib/api-error";

export async function saveCatalogueItem(values: SaveCatalogueInput): Promise<{ ok: true; code: string }> {
  const response = await fetch("/api/catalogue", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return json as { ok: true; code: string };
}

export async function deleteCatalogueItem(code: string): Promise<{ ok: true }> {
  const response = await fetch(`/api/catalogue/${encodeURIComponent(code)}`, { method: "DELETE" });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return { ok: true };
}
