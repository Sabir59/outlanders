import "server-only";
import type { Pool } from "pg";

export type CustomPageRow = { slug: string; title: string; description: string; createdAt: string };

export async function selectCustomPages(db: Pool): Promise<CustomPageRow[]> {
  const { rows } = await db.query<{ slug: string; title: string; description: string; created_at: Date }>(
    "select slug, title, description, created_at from custom_pages order by created_at",
  );
  return rows.map((row) => ({ slug: row.slug, title: row.title, description: row.description, createdAt: row.created_at.toISOString() }));
}

/** False when the address is taken. */
export async function insertCustomPage(db: Pool, page: Omit<CustomPageRow, "createdAt">): Promise<boolean> {
  const { rowCount } = await db.query(
    "insert into custom_pages (slug, title, description) values ($1, $2, $3) on conflict (slug) do nothing",
    [page.slug, page.title, page.description],
  );
  return rowCount === 1;
}

/** Removes the page and its saved blocks together. False when there was no such page. */
export async function removeCustomPage(db: Pool, slug: string, pageKey: string): Promise<boolean> {
  const client = await db.connect();
  try {
    await client.query("begin");
    const { rowCount } = await client.query("delete from custom_pages where slug = $1", [slug]);
    await client.query("delete from pages where slug = $1", [pageKey]);
    await client.query("commit");
    return rowCount === 1;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
