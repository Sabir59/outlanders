/**
 * Editor media network layer.
 *
 * uploadMedia → POST /api/media (owner session cookie; multipart `file`, shrunk to a WebP ≤ 200 KB in the browser first;
 *               returns the stored image's path)
 * listMedia   → GET  /api/media (owner session cookie; the owner's uploads, newest first)
 * Real endpoint, no mock: files are stored in Postgres (or DATA_DIR/media locally) and served from /media/<name>.
 */
import { ApiError } from "@/lib/api-error";
import { compressImage } from "@/lib/compress-image";

export type MediaItem = { src: string };

export async function uploadMedia(file: File): Promise<MediaItem> {
  const body = new FormData();
  body.set("file", await compressImage(file));
  const response = await fetch("/api/media", { method: "POST", body });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return json as MediaItem;
}

export async function listMedia(): Promise<MediaItem[]> {
  const response = await fetch("/api/media", { cache: "no-store" });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return (json as { items: MediaItem[] }).items;
}
