import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { database } from "@/lib/db/client";
import { insertFile, selectFile, selectMediaNames } from "@/lib/db/files";
import { ACCEPTED_UPLOAD_TYPES, type UploadType } from "@/features/page-builder/blocks/media";
import { dataPath } from "./submissions";

/**
 * Photos the owner uploads (editor, admin, gallery): the `media_files` table, or files under DATA_DIR/media without a
 * database. Random names, served by app/media/[name]. New uploads are always WebP under 200 KB (made in the browser).
 */

const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;
const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

/** The file really is the image type it claims (first bytes), not just named like one. */
export function matchesSignature(bytes: Uint8Array, type: UploadType) {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes[0] === 0x89 && ascii(1, 4) === "PNG";
  return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
}

export async function saveMedia(bytes: ArrayBuffer, type: UploadType) {
  const name = `${randomUUID()}.${ACCEPTED_UPLOAD_TYPES[type]}`;
  const db = await database();
  if (db) {
    await insertFile(db, "media_files", name, type, new Uint8Array(bytes));
  } else {
    await mkdir(dataPath("media"), { recursive: true });
    await writeFile(dataPath("media", name), Buffer.from(bytes));
  }
  return `/media/${name}`;
}

/** Newest first. */
export async function listMedia() {
  const db = await database();
  if (db) return (await selectMediaNames(db)).map((name) => ({ src: `/media/${name}` }));
  const names = await readdir(dataPath("media")).catch(() => [] as string[]);
  const files = await Promise.all(
    names.filter((name) => FILE_NAME.test(name)).map(async (name) => ({ name, modified: (await stat(dataPath("media", name))).mtimeMs })),
  );
  return files.sort((a, b) => b.modified - a.modified).map((file) => ({ src: `/media/${file.name}` }));
}

/** The stored file, or null for an unknown or malformed name. */
export async function readMedia(name: string) {
  const match = FILE_NAME.exec(name);
  if (!match) return null;
  const db = await database();
  if (db) return selectFile(db, "media_files", name);
  try {
    return { bytes: await readFile(dataPath("media", name)), contentType: CONTENT_TYPES[match[1] as keyof typeof CONTENT_TYPES] };
  } catch {
    return null;
  }
}
