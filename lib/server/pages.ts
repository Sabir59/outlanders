import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { database } from "@/lib/db/client";
import { selectPage, upsertPage } from "@/lib/db/pages";
import { dataPath } from "@/lib/server/submissions";

/**
 * Saved page-builder data: the `pages` table, or `DATA_DIR/pages/<slug>.json` without a database. Stored as given;
 * callers validate with the page-data schema on the way in and out.
 */

export async function readPageData(slug: string): Promise<unknown | null> {
  const db = await database();
  if (db) return selectPage(db, slug);
  try {
    return JSON.parse(await readFile(dataPath("pages", `${slug}.json`), "utf8")) as unknown;
  } catch {
    return null;
  }
}

export async function writePageData(slug: string, data: unknown) {
  const db = await database();
  if (db) return upsertPage(db, slug, data);
  await mkdir(dataPath("pages"), { recursive: true });
  // Write then rename, so a crash mid-write never leaves half a page behind.
  const temporary = dataPath("pages", `${slug}.json.tmp`);
  await writeFile(temporary, JSON.stringify(data), "utf8");
  await rename(temporary, dataPath("pages", `${slug}.json`));
}
