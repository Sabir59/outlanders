import type { StaticImageData } from "next/image";
import { photos } from "@/content/photos";

/**
 * An image the owner points at, stored as a string (page-builder blocks, store products):
 * - `photo:<key>` → one of the club's photos in `content/photos.ts` (optimised by next/image)
 * - `/media/<uuid>.<ext>` → a photo the owner uploaded (stored under DATA_DIR/media)
 * - "" → no image yet
 */
export type ImageRef = string;

export type PhotoKey = keyof typeof photos;
export const photoKeys = Object.keys(photos) as PhotoKey[];

export const UPLOAD_PATTERN = /^\/media\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/;
export const PHOTO_PATTERN = /^photo:([A-Za-z0-9]+)$/;

export function isImageRef(value: string) {
  if (value === "" || UPLOAD_PATTERN.test(value)) return true;
  const key = PHOTO_PATTERN.exec(value)?.[1];
  return Boolean(key && key in photos);
}

export type ResolvedImage = { src: string | StaticImageData; alt: string; uploaded: boolean } | null;

/** The image to render, with the library photo's own alt text as the fallback for an empty alt field. */
export function resolveImage(ref: ImageRef | undefined): ResolvedImage {
  if (!ref) return null;
  if (UPLOAD_PATTERN.test(ref)) return { src: ref, alt: "", uploaded: true };
  const key = PHOTO_PATTERN.exec(ref)?.[1];
  if (key && key in photos) {
    const photo = photos[key as PhotoKey];
    return { src: photo.src, alt: photo.alt, uploaded: false };
  }
  return null;
}

/** A thumbnail URL for plain <img> previews (admin and editor UI). */
export function previewSrc(ref: ImageRef | undefined) {
  const resolved = resolveImage(ref);
  if (!resolved) return null;
  return typeof resolved.src === "string" ? resolved.src : resolved.src.src;
}

/** What the owner can pick from their device. The browser turns it into a WebP before it's sent (lib/compress-image.ts). */
export const ACCEPTED_UPLOAD_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
export type UploadType = keyof typeof ACCEPTED_UPLOAD_TYPES;
/** The largest photo the browser will try to shrink (phone photos are 3–12 MB). */
export const MAX_SOURCE_BYTES = 30 * 1024 * 1024;
/** What the server stores: WebP only, at most 200 KB (owner's rule, keeps the free hosting quota). */
export const STORED_UPLOAD_TYPE = "image/webp" satisfies UploadType;
/** Only from browsers that can't write WebP (older Safari), so no one is shut out; same 200 KB limit. */
export const FALLBACK_UPLOAD_TYPE = "image/jpeg" satisfies UploadType;
export const STORED_UPLOAD_TYPES: readonly string[] = [STORED_UPLOAD_TYPE, FALLBACK_UPLOAD_TYPE];
export const MAX_UPLOAD_BYTES = 200 * 1024;
/** Longest side of a stored upload: sharp on a full-width hero, and it keeps the file under the limit. */
export const MAX_UPLOAD_EDGE = 2000;
