// Prints an OWNER_PASSWORD_HASH for the page editor login.
// Usage: node scripts/hash-password.mjs "the owner's password"
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Usage: node scripts/hash-password.mjs "<password of 12+ characters>"');
  process.exit(1);
}

const N = 2 ** 15, r = 8, p = 1;
const salt = randomBytes(16);
const key = scryptSync(password.normalize("NFKC"), salt, 64, { N, r, p, maxmem: 128 * N * r * 2 });
console.log(["scrypt", N, r, p, salt.toString("base64url"), key.toString("base64url")].join("$"));
