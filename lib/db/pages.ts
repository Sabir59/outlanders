import "server-only";
import type { Pool } from "pg";

export async function selectPage(db: Pool, slug: string): Promise<unknown | null> {
  const { rows } = await db.query<{ data: unknown }>("select data from pages where slug = $1", [slug]);
  return rows[0]?.data ?? null;
}

export async function upsertPage(db: Pool, slug: string, data: unknown) {
  await db.query(
    `insert into pages (slug, data, updated_at) values ($1, $2, now())
     on conflict (slug) do update set data = excluded.data, updated_at = now()`,
    [slug, JSON.stringify(data)],
  );
}
