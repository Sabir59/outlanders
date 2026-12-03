import "server-only";
import type { Pool } from "pg";

/** One JSON document per key (migration 004). */
export async function selectDocument(db: Pool, key: string): Promise<{ data: unknown; updatedAt: string } | null> {
  const { rows } = await db.query<{ data: unknown; updated_at: Date }>("select data, updated_at from site_documents where key = $1", [key]);
  const row = rows[0];
  return row ? { data: row.data, updatedAt: row.updated_at.toISOString() } : null;
}

export async function upsertDocument(db: Pool, key: string, data: unknown) {
  await db.query(
    "insert into site_documents (key, data) values ($1, $2) on conflict (key) do update set data = excluded.data, updated_at = now()",
    [key, JSON.stringify(data)],
  );
}
