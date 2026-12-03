import "server-only";
import { randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { database } from "@/lib/db/client";
import { insertFile } from "@/lib/db/files";
import { insertEmailSignup, insertMembershipApplication, type MembershipRecord } from "@/lib/db/submissions";
import { serverEnv } from "@/lib/env.server";
import { ACCEPTED_UPLOAD_TYPES, type UploadType } from "@/lib/media";

/**
 * Where form submissions go: Postgres when DATABASE_URL is set, otherwise one JSON line per record under DATA_DIR
 * (local development). Card photos go to the `card_photos` table, or under DATA_DIR/card-photos without a database.
 */

type Collection = "membership-applications" | "email-signups";

export function dataPath(...parts: string[]) {
  // Runtime data, not source: keep it out of the build's file tracing.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), serverEnv.DATA_DIR, ...parts);
}

async function appendLine(collection: Collection, record: object) {
  const id = randomUUID();
  await mkdir(dataPath(), { recursive: true });
  await appendFile(dataPath(`${collection}.jsonl`), `${JSON.stringify({ id, receivedAt: new Date().toISOString(), ...record })}\n`, "utf8");
  return id;
}

async function readLines<T>(collection: Collection): Promise<T[]> {
  try {
    const raw = await readFile(dataPath(`${collection}.jsonl`), "utf8");
    return raw
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as T);
  } catch {
    return [];
  }
}

/** Stores an application; returns its id. */
export async function saveMembershipApplication(record: MembershipRecord) {
  const db = await database();
  return db ? insertMembershipApplication(db, record) : appendLine("membership-applications", record);
}

/** Adds an email to a list; `created` is false when it was already there. */
export async function saveEmailSignup(email: string, list: string): Promise<{ created: boolean }> {
  const db = await database();
  if (db) return { created: await insertEmailSignup(db, email, list) };
  const existing = await readLines<{ email: string; list: string }>("email-signups");
  if (existing.some((entry) => entry.email === email && entry.list === list)) return { created: false };
  await appendLine("email-signups", { email, list });
  return { created: true };
}

/** Saves an uploaded card photo (a WebP made in the browser, or a JPEG) with a random name; returns the stored name. */
export async function saveCardPhoto(bytes: ArrayBuffer, type: UploadType) {
  const name = `${randomUUID()}.${ACCEPTED_UPLOAD_TYPES[type]}`;
  const db = await database();
  if (db) {
    await insertFile(db, "card_photos", name, type, new Uint8Array(bytes));
    return name;
  }
  await mkdir(dataPath("card-photos"), { recursive: true });
  await writeFile(dataPath("card-photos", name), Buffer.from(bytes));
  return name;
}
