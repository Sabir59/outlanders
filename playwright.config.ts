import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { E2E_DATA_DIR } from "./e2e/data-dir";

const PORT = 3200;

// node scripts/hash-password.mjs "local-test-password-only"
const TEST_HASH = "scrypt$32768$8$1$oufndLJQcjtoDxbHwzj3wg$FcuQfWplhCukWonf1q4YGkKp0R658IjcPgdIrq5j0HobOs5-mKG2eQFNp6yFr-5MxLp2F3L0v0YO5V_QyxapYw";

// When a local .env file also sets the hash, Next's env loader expands `$` in the value passed here too; escape it then.
const localEnvSetsHash = [".env", ".env.local", ".env.development", ".env.development.local"].some(
  (file) => existsSync(file) && /^OWNER_PASSWORD_HASH=/m.test(readFileSync(file, "utf8")),
);

/**
 * End-to-end checks against a local dev server with a throwaway owner login and the disk store (`.data-e2e`).
 * The credentials below are test-only and unlock nothing outside this machine.
 */
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  // Traces and failure artifacts are written while tests run. Outside the project, so the e2e dev server's file
  // watcher doesn't see them: inside, it rebuilt and reloaded open pages in a loop (seen on /sign-in).
  outputDir: path.join(tmpdir(), "outlanders-e2e-results"),
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node node_modules/next/dist/bin/next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      NEXT_DIST_DIR: ".next-e2e",
      // Outside the project, so writes during the run don't wake the dev server's file watcher.
      DATA_DIR: E2E_DATA_DIR,
      DATABASE_URL: "",
      OWNER_EMAIL: "owner@example.com",
      OWNER_PASSWORD_HASH: localEnvSetsHash ? TEST_HASH.replaceAll("$", "\\$") : TEST_HASH,
      SESSION_SECRET: "e2e-only-session-secret-0123456789-abcdef",
    },
  },
});
