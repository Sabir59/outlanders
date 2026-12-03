import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { customPageRecordSchema, type CustomPageRecord, type NewPage } from "@/features/page-builder/schemas/custom-page.schema";
import { database } from "@/lib/db/client";
import { insertCustomPage, removeCustomPage, selectCustomPages } from "@/lib/db/custom-pages";
import { readPageData } from "@/lib/server/pages";
import { dataPath } from "@/lib/server/submissions";

/**
 * Pages the owner makes in the editor: the `custom_pages` table, or `DATA_DIR/custom-pages.json` without a database.
 * A page's blocks are saved with the other pages under `custom-<slug>`, so a made page can never overwrite a built-in
 * one. It is live once it has been published at least once.
 */

export const CUSTOM_PAGES_TAG = "custom-pages";

export const customPageKey = (slug: string) => `custom-${slug}`;

async function readDisk(): Promise<unknown[]> {
  try {
    const rows: unknown = JSON.parse(await readFile(dataPath("custom-pages.json"), "utf8"));
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function writeDisk(rows: CustomPageRecord[]) {
  await mkdir(dataPath(), { recursive: true });
  // Write then rename, so a crash mid-write never leaves half a list behind.
  const temporary = dataPath("custom-pages.json.tmp");
  await writeFile(temporary, JSON.stringify(rows, null, 2), "utf8");
  await rename(temporary, dataPath("custom-pages.json"));
}

/** Every made page, oldest first; a record that no longer validates is left out. Not cached: the editor's view. */
export async function readCustomPages(): Promise<CustomPageRecord[]> {
  const db = await database();
  const rows: unknown[] = db ? await selectCustomPages(db) : await readDisk();
  return rows.flatMap((row) => {
    const parsed = customPageRecordSchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function readCustomPage(slug: string) {
  return (await readCustomPages()).find((page) => page.slug === slug) ?? null;
}

/** True once the page has been published. */
export async function isCustomPageLive(slug: string) {
  return (await readPageData(customPageKey(slug))) !== null;
}

/** Serialises disk writes within this process, so two quick changes can't overwrite each other. */
let diskQueue: Promise<unknown> = Promise.resolve();

function queued<T>(task: () => Promise<T>): Promise<T> {
  const run = diskQueue.then(task, task);
  diskQueue = run.catch(() => undefined);
  return run;
}

/** False when the address is already taken. */
export async function createCustomPage(page: NewPage): Promise<boolean> {
  const db = await database();
  if (db) return insertCustomPage(db, page);
  return queued(async () => {
    const rows = await readCustomPages();
    if (rows.some((row) => row.slug === page.slug)) return false;
    await writeDisk([...rows, { ...page, createdAt: new Date().toISOString() }]);
    return true;
  });
}

/** Deletes the page and its saved blocks. False when there was no such page. */
export async function deleteCustomPage(slug: string): Promise<boolean> {
  const db = await database();
  if (db) return removeCustomPage(db, slug, customPageKey(slug));
  return queued(async () => {
    const rows = await readCustomPages();
    if (!rows.some((row) => row.slug === slug)) return false;
    await writeDisk(rows.filter((row) => row.slug !== slug));
    await rm(dataPath("pages", `${customPageKey(slug)}.json`), { force: true });
    return true;
  });
}
