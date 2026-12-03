import { rm } from "node:fs/promises";
import { E2E_DATA_DIR } from "./data-dir";

/** Each run starts from the design's seed: drop the previous run's published pages and test submissions. */
export default async function globalSetup() {
  await rm(E2E_DATA_DIR, { recursive: true, force: true });
}
