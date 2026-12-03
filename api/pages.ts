/**
 * Page builder network layer.
 *
 * publishPage      → POST   /api/pages               (owner session cookie; validates and stores the page, then refreshes it)
 * createCustomPage → POST   /api/pages/custom        (reserves a new page's address; it goes live on first publish)
 * deleteCustomPage → DELETE /api/pages/custom/:slug  (removes a made page and its blocks)
 * Real endpoints, no mock: storage is Postgres, or the disk store in local development.
 */
import type { NewPageValues } from "@/features/page-builder/schemas/custom-page.schema";
import type { PublishPageValues } from "@/features/page-builder/schemas/page-data.schema";
import { ApiError } from "@/lib/api-error";

async function send(url: string, init: RequestInit) {
  const response = await fetch(url, init);
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json as ConstructorParameters<typeof ApiError>[1]);
  return json;
}

const jsonBody = (values: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(values),
});

export async function publishPage(values: PublishPageValues): Promise<{ ok: true }> {
  await send("/api/pages", jsonBody(values));
  return { ok: true };
}

export async function createCustomPage(values: NewPageValues): Promise<{ ok: true; slug: string }> {
  return (await send("/api/pages/custom", jsonBody(values))) as { ok: true; slug: string };
}

export async function deleteCustomPage(slug: string): Promise<{ ok: true }> {
  await send(`/api/pages/custom/${encodeURIComponent(slug)}`, { method: "DELETE" });
  return { ok: true };
}
