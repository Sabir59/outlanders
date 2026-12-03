import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { cacheLife, cacheTag } from "next/cache";
import { seedMoments, type MomentRecord } from "@/content/moments";
import { database } from "@/lib/db/client";
import { selectDocument, upsertDocument } from "@/lib/db/documents";
import { gallerySchema } from "@/lib/gallery";
import { dataPath } from "@/lib/server/submissions";

/**
 * The gallery store (docs/app/data-plan.md §12): one document, `site_documents['gallery']` or `DATA_DIR/gallery.json`.
 * Until the owner saves, it's the seed from content/moments.ts. Rows that no longer pass the schema are left out.
 */

export const GALLERY_TAG = "gallery";
const KEY = "gallery";
const FILE = "gallery.json";

function validRows(data: unknown): MomentRecord[] {
  const list = (data as { moments?: unknown } | null)?.moments;
  if (!Array.isArray(list)) return seedMoments;
  const parsed = gallerySchema.safeParse({ moments: list });
  if (parsed.success) return parsed.data.moments;
  // Keep what still fits rather than blanking the gallery over one bad row.
  return list.flatMap((row) => {
    const one = gallerySchema.safeParse({ moments: [row] });
    return one.success ? one.data.moments : [];
  });
}

/** Every photo in order, for the admin and the editor. Not cached. */
export async function readGallery(): Promise<MomentRecord[]> {
  const db = await database();
  if (db) {
    const document = await selectDocument(db, KEY);
    return document ? validRows(document.data) : seedMoments;
  }
  try {
    return validRows(JSON.parse(await readFile(dataPath(FILE), "utf8")));
  } catch {
    return seedMoments;
  }
}

let diskQueue: Promise<unknown> = Promise.resolve();

/** Replaces the whole list (already validated by the route). */
export async function saveGallery(moments: MomentRecord[]) {
  const db = await database();
  if (db) return upsertDocument(db, KEY, { moments });
  const run = diskQueue.then(async () => {
    await mkdir(dataPath(), { recursive: true });
    // Write then rename, so a crash mid-write never leaves half a gallery behind.
    const temporary = dataPath(`${FILE}.tmp`);
    await writeFile(temporary, JSON.stringify({ moments }, null, 2), "utf8");
    await rename(temporary, dataPath(FILE));
  });
  diskQueue = run.catch(() => undefined);
  return run;
}

/** What the site shows. Cached and tagged; a save in /admin expires it. Falls back to the seed if storage fails. */
export async function loadGallery(): Promise<MomentRecord[]> {
  "use cache";
  cacheTag(GALLERY_TAG);
  cacheLife("minutes");
  try {
    return await readGallery();
  } catch {
    return seedMoments;
  }
}
