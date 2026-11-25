// Verify step 4: the design gate and the theme check. Reports "blocked" honestly when they can't run yet.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const steps = [
  ["scripts/check-design.mjs", []],
  ["scripts/generate-theme.mjs", ["--check"]],
];

if (!existsSync("design")) {
  console.log("design gate: blocked: no design export (design/ is missing)");
  console.log("theme check: blocked: no design export");
  process.exit(0);
}

let failed = false;
for (const [script, args] of steps) {
  if (!existsSync(script)) {
    console.log(`${script}: blocked: script missing (see docs/DESIGN-GATHERING.md §5)`);
    continue;
  }
  const result = spawnSync(process.execPath, [script, ...args], { stdio: "inherit" });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
