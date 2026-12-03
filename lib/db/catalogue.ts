import "server-only";
import type { Pool } from "pg";
import type { CatalogueStatus, CatalogueType } from "@/lib/catalogue";

export type CatalogueRow = { code: string; type: CatalogueType; data: unknown; status: CatalogueStatus; updatedAt: string };

export async function selectCatalogue(db: Pool): Promise<CatalogueRow[]> {
  const { rows } = await db.query<{ code: string; type: CatalogueType; data: unknown; status: CatalogueStatus; updated_at: Date }>(
    "select code, type, data, status, updated_at from catalogue_items order by code",
  );
  return rows.map((row) => ({ code: row.code, type: row.type, data: row.data, status: row.status, updatedAt: row.updated_at.toISOString() }));
}

export async function countCatalogue(db: Pool) {
  const { rows } = await db.query<{ count: string }>("select count(*) from catalogue_items");
  return Number(rows[0]?.count ?? 0);
}

/** Inserts the seed records once; a concurrent first request inserting the same codes is ignored. */
export async function insertSeed(db: Pool, items: { code: string; type: CatalogueType; slug: string; status: CatalogueStatus; data: unknown }[]) {
  for (const item of items) {
    await db.query(
      "insert into catalogue_items (code, type, slug, status, data) values ($1, $2, $3, $4, $5) on conflict do nothing",
      [item.code, item.type, item.slug, item.status, JSON.stringify(item.data)],
    );
  }
}

export async function insertItem(db: Pool, item: { code: string; type: CatalogueType; slug: string; status: CatalogueStatus; data: object }) {
  await db.query("insert into catalogue_items (code, type, slug, status, data) values ($1, $2, $3, $4, $5)", [
    item.code,
    item.type,
    item.slug,
    item.status,
    JSON.stringify(item.data),
  ]);
}

/** Updates by code; the type and slug never change. Returns false when the code doesn't exist. */
export async function updateItem(db: Pool, item: { code: string; type: CatalogueType; status: CatalogueStatus; data: object }) {
  const result = await db.query("update catalogue_items set status = $3, data = $4, updated_at = now() where code = $1 and type = $2", [
    item.code,
    item.type,
    item.status,
    JSON.stringify(item.data),
  ]);
  return (result.rowCount ?? 0) > 0;
}

/** Removes one record for good. Returns false when the code doesn't exist. */
export async function deleteItem(db: Pool, code: string) {
  const result = await db.query("delete from catalogue_items where code = $1", [code]);
  return (result.rowCount ?? 0) > 0;
}
