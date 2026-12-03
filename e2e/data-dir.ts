import { tmpdir } from "node:os";
import path from "node:path";

/** The e2e server's DATA_DIR: published pages and test submissions, wiped before each run. */
export const E2E_DATA_DIR = path.join(tmpdir(), "outlanders-e2e-data");
