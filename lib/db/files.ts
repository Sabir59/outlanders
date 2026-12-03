import "server-only";
import type { Pool } from "pg";

/** Uploaded images (migration 005): `media_files` is served at /media/<name>; `card_photos` is never served. */
type FileTable = "media_files" | "card_photos";

export async function insertFile(db: Pool, table: FileTable, name: string, contentType: string, bytes: Uint8Array) {
  await db.query(`insert into ${table} (name, content_type, bytes) values ($1, $2, $3)`, [name, contentType, Buffer.from(bytes)]);
}

export async function selectFile(db: Pool, table: FileTable, name: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  const { rows } = await db.query<{ bytes: Buffer; content_type: string }>(`select bytes, content_type from ${table} where name = $1`, [name]);
  const row = rows[0];
  return row ? { bytes: row.bytes, contentType: row.content_type } : null;
}

/** Names only, newest first. */
export async function selectMediaNames(db: Pool): Promise<string[]> {
  const { rows } = await db.query<{ name: string }>("select name from media_files order by created_at desc");
  return rows.map((row) => row.name);
}
