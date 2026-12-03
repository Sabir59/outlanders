import "server-only";
import { Pool } from "pg";
import { serverEnv } from "@/lib/env.server";
import { MIGRATIONS } from "./migrations";

/**
 * The one Postgres pool, or null when DATABASE_URL is empty (local development falls back to the disk store).
 * Only `lib/db/` touches it; route handlers and Server Components call the query modules.
 */

const globalForDb = globalThis as unknown as { outlandersPool?: Pool; outlandersSchema?: Promise<void> };

function pool(): Pool | null {
  if (!serverEnv.DATABASE_URL) return null;
  globalForDb.outlandersPool ??= new Pool({ connectionString: serverEnv.DATABASE_URL, max: 5 });
  return globalForDb.outlandersPool;
}

/** Any fixed number: the lock every instance takes while migrating. */
const MIGRATION_LOCK = 7_310_412;

/**
 * Applies pending migrations once per process, forward-only, inside one transaction each. On serverless hosts several
 * instances can start together, so each migration takes a database-wide lock and re-checks before running.
 */
async function migrate(db: Pool) {
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())");
  const { rows } = await db.query<{ id: string }>("select id from schema_migrations");
  const applied = new Set(rows.map((row) => row.id));
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.id)) continue;
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock($1)", [MIGRATION_LOCK]);
      const done = await client.query("select 1 from schema_migrations where id = $1", [migration.id]);
      if (done.rowCount) {
        await client.query("commit");
        continue;
      }
      await client.query(migration.sql);
      await client.query("insert into schema_migrations (id) values ($1) on conflict do nothing", [migration.id]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
}

/** The migrated pool, or null without a database. */
export async function database(): Promise<Pool | null> {
  const db = pool();
  if (!db) return null;
  globalForDb.outlandersSchema ??= migrate(db).catch((error: unknown) => {
    globalForDb.outlandersSchema = undefined;
    throw error;
  });
  await globalForDb.outlandersSchema;
  return db;
}
