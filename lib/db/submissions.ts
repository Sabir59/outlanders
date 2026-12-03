import "server-only";
import { randomUUID } from "node:crypto";
import type { Pool } from "pg";

export type MembershipRecord = {
  fullName: string;
  dateOfBirth: string;
  mobile: string;
  email: string;
  bloodGroup: string;
  photoFile: string;
};

export async function insertMembershipApplication(db: Pool, record: MembershipRecord) {
  const id = randomUUID();
  await db.query(
    `insert into membership_applications (id, full_name, date_of_birth, mobile, email, blood_group, photo_file)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, record.fullName, record.dateOfBirth, record.mobile, record.email, record.bloodGroup, record.photoFile],
  );
  return id;
}

/** Returns false when this email is already on the list (the unique constraint keeps it idempotent under races too). */
export async function insertEmailSignup(db: Pool, email: string, list: string) {
  const { rowCount } = await db.query(
    "insert into email_signups (id, email, list) values ($1, $2, $3) on conflict (email, list) do nothing",
    [randomUUID(), email, list],
  );
  return rowCount === 1;
}
