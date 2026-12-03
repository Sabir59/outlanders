import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { cacheLife, cacheTag } from "next/cache";
import { seedActivities, type Activity } from "@/content/activities";
import { resolveProduct, seedProducts, type Product } from "@/content/products";
import {
  activityRecordSchema,
  productRecordSchema,
  withoutStatus,
  type CatalogueStatus,
  type CatalogueType,
  type SaveCatalogue,
  type StoredActivity,
  type StoredProduct,
} from "@/lib/catalogue";
import { database } from "@/lib/db/client";
import { selectDocument, upsertDocument } from "@/lib/db/documents";
import { countCatalogue, deleteItem, insertItem, insertSeed, selectCatalogue, updateItem, type CatalogueRow } from "@/lib/db/catalogue";
import { dataPath } from "@/lib/server/submissions";

/**
 * The catalogue store (docs/app/data-plan.md): the `catalogue_items` table, or `DATA_DIR/catalogue.json` without a
 * database. Until the owner saves anything, it holds the seed from `content/` so the site looks as designed on day one.
 * Every record is re-validated on the way out; one that no longer passes is left out rather than breaking a page.
 */

export const CATALOGUE_TAG = "catalogue";
const SEEDED_MARKER = "catalogue-seeded";

type DiskRow = CatalogueRow & { slug: string };

function seedRows(): DiskRow[] {
  const now = new Date(0).toISOString();
  return [
    ...seedActivities.map((item) => ({ code: item.code, type: "activity" as const, slug: item.slug, status: "published" as const, updatedAt: now, data: item })),
    ...seedProducts.map((item) => ({ code: item.code, type: "product" as const, slug: item.slug, status: "published" as const, updatedAt: now, data: item })),
  ];
}

async function readDisk(): Promise<DiskRow[]> {
  try {
    return JSON.parse(await readFile(dataPath("catalogue.json"), "utf8")) as DiskRow[];
  } catch {
    return seedRows();
  }
}

async function writeDisk(rows: DiskRow[]) {
  await mkdir(dataPath(), { recursive: true });
  // Write then rename, so a crash mid-write never leaves half a catalogue behind.
  const temporary = dataPath("catalogue.json.tmp");
  await writeFile(temporary, JSON.stringify(rows, null, 2), "utf8");
  await rename(temporary, dataPath("catalogue.json"));
}

async function readRows(): Promise<CatalogueRow[]> {
  const db = await database();
  if (!db) return readDisk();
  // Seed once, ever: after that an empty table means the owner deleted everything, not "new install".
  if (!(await selectDocument(db, SEEDED_MARKER))) {
    if ((await countCatalogue(db)) === 0) await insertSeed(db, seedRows());
    await upsertDocument(db, SEEDED_MARKER, true);
  }
  return selectCatalogue(db);
}

function parseRows(rows: CatalogueRow[]) {
  const activities: StoredActivity[] = [];
  const products: StoredProduct[] = [];
  for (const row of rows) {
    const record = { ...(row.data as object), status: row.status };
    if (row.type === "activity") {
      const parsed = activityRecordSchema.safeParse(record);
      if (parsed.success) activities.push({ ...parsed.data, updatedAt: row.updatedAt });
    } else {
      const parsed = productRecordSchema.safeParse(record);
      if (parsed.success) products.push({ ...parsed.data, updatedAt: row.updatedAt });
    }
  }
  return { activities, products };
}

/** Everything, every status: the admin's view. Not cached. */
export async function readCatalogue() {
  return parseRows(await readRows());
}

export type SaveResult = { ok: true } | { ok: false; status: 404 | 409; message: string; field?: "code" | "slug" };

/** Serialises disk writes within this process, so two quick saves can't overwrite each other. */
let diskQueue: Promise<unknown> = Promise.resolve();

export async function saveCatalogueItem(input: SaveCatalogue): Promise<SaveResult> {
  const { status, ...record } = input.item;
  const row = { code: record.code, type: input.type as CatalogueType, slug: record.slug, status: status as CatalogueStatus, data: record };

  const db = await database();
  const rows = db ? await readRows() : null;

  const check = (existing: CatalogueRow[] | DiskRow[]): SaveResult | null => {
    const current = existing.find((item) => item.code === row.code);
    if (input.mode === "create") {
      if (current) return { ok: false, status: 409, field: "code", message: `${row.code} is already used. Codes are permanent, so pick another.` };
      const slugTaken = existing.some((item) => item.type === row.type && slugOf(item) === row.slug);
      if (slugTaken) return { ok: false, status: 409, field: "slug", message: "Another item already uses that page address." };
      return null;
    }
    if (!current || current.type !== row.type) return { ok: false, status: 404, message: `${row.code} wasn’t found. It may have been created in another tab — reload the list.` };
    // The address is fixed once created, like the code: links and shared WhatsApp messages keep working.
    if (slugOf(current) !== row.slug) return { ok: false, status: 409, field: "slug", message: "The page address can’t change after an item is created." };
    return null;
  };

  if (db && rows) {
    const problem = check(rows);
    if (problem) return problem;
    if (input.mode === "create") await insertItem(db, row);
    else if (!(await updateItem(db, row))) return { ok: false, status: 404, message: `${row.code} wasn’t found.` };
    return { ok: true };
  }

  const run = diskQueue.then(async (): Promise<SaveResult> => {
    const existing = await readDisk();
    const problem = check(existing);
    if (problem) return problem;
    const next: DiskRow = { ...row, updatedAt: new Date().toISOString() };
    await writeDisk(input.mode === "create" ? [...existing, next] : existing.map((item) => (item.code === row.code ? next : item)));
    return { ok: true };
  });
  diskQueue = run.catch(() => undefined);
  return run;
}

/**
 * Deletes an item for good (the owner asked for it, 2026-12-02; archive still hides without deleting). Page blocks
 * that pointed at the code render nothing on the site and show a notice in the editor. False = no such code.
 */
export async function deleteCatalogueItem(code: string): Promise<boolean> {
  const db = await database();
  if (db) {
    await readRows(); // seeds a fresh table first, so the seed can never come back after a delete
    return deleteItem(db, code);
  }
  const run = diskQueue.then(async () => {
    const existing = await readDisk();
    const next = existing.filter((item) => item.code !== code);
    if (next.length === existing.length) return false;
    await writeDisk(next);
    return true;
  });
  diskQueue = run.catch(() => undefined);
  return run;
}

function slugOf(row: CatalogueRow) {
  return "slug" in row && typeof row.slug === "string" ? row.slug : ((row.data as { slug?: string }).slug ?? "");
}

export type Catalogue = { activities: Activity[]; products: Product[] };

const seedCatalogue = (): Catalogue => ({ activities: seedActivities, products: seedProducts.map(resolveProduct) });

/**
 * What the public site shows: live records only, product photos resolved. Cached and tagged; a save in /admin
 * expires the tag. Falls back to the seed if the store can't be read, so a database hiccup never blanks the calendar.
 */
export async function loadCatalogue(): Promise<Catalogue> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");
  try {
    const { activities, products } = await readCatalogue();
    return {
      activities: activities.filter((item) => item.status === "published").map(withoutStatus),
      products: products.filter((item) => item.status === "published").map((item) => resolveProduct(withoutStatus(item))),
    };
  } catch {
    return seedCatalogue();
  }
}

/** For the page editor: every item with its status, products resolved for preview. Not cached (owner only). */
export async function readEditorCatalogue() {
  const { activities, products } = await readCatalogue();
  return {
    activities,
    products: products.map(({ status, ...item }) => ({ ...resolveProduct(item), status })),
  };
}

export async function loadActivity(slug: string) {
  return (await loadCatalogue()).activities.find((activity) => activity.slug === slug);
}

export async function loadProduct(slug: string) {
  return (await loadCatalogue()).products.find((product) => product.slug === slug);
}
