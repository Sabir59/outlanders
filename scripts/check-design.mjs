// The design gate (DESIGN-GATHERING §4). Zero dependencies; exits 1 on any FAIL.
// Usage: node scripts/check-design.mjs [designDir] [--json]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const DIR = args.find((arg) => !arg.startsWith("--")) ?? "design";
const asJson = args.includes("--json");
const THEME = "docs/app/theme.json";

const fails = [];
const warns = [];
const fail = (gate, message) => fails.push(`${gate} ${message}`);
const warn = (gate, message) => warns.push(`${gate} ${message}`);

const specFile = (name) => join(DIR, "spec", name);
const required = ["README.md", "spec/tokens.light.json", "spec/typography.json", "spec/components.json", "spec/prototype.json", "spec/icons.json"];

// G1 files
for (const file of required) if (!existsSync(join(DIR, file))) fail("G1", `missing ${file}`);
const screenFiles = existsSync(join(DIR, "spec")) ? readdirSync(join(DIR, "spec")).filter((f) => /^screens-\d+-\d+\.json$/.test(f)) : [];
if (!screenFiles.length) fail("G1", "no spec/screens-*.json");

// G2 parse
const parsed = {};
for (const file of [...required.filter((f) => f.endsWith(".json")).map((f) => f.slice(5)), ...screenFiles]) {
  if (!existsSync(specFile(file))) continue;
  try {
    parsed[file] = JSON.parse(readFileSync(specFile(file), "utf8"));
    if (!parsed[file].section || !parsed[file].exportedWith) warn("G2", `${file}: no section / exportedWith`);
  } catch (error) {
    fail("G2", `${file}: ${error.message}`);
  }
}

// G3 tokens
const tokens = parsed["tokens.light.json"]?.collections ?? {};
const variableNames = new Set(Object.values(tokens).flatMap((c) => Object.keys(c.variables)));
for (const [collection, { variables }] of Object.entries(tokens)) {
  for (const [name, variable] of Object.entries(variables)) {
    if (variable.alias && !variableNames.has(variable.alias)) fail("G3", `${collection}/${name} aliases missing ${variable.alias}`);
    if (variable.value === undefined || variable.value === null) fail("G3", `${collection}/${name} has no value`);
    if (!variable.code) warn("G3", `${collection}/${name} has no Web code syntax`);
  }
}
if (!existsSync(specFile("tokens.dark.json"))) warn("G3", "no dark tokens (light-only design)");

// Walk every node of every screen and component.
const screens = screenFiles.flatMap((file) => parsed[file]?.screens ?? []);
const components = parsed["components.json"]?.components ?? [];
const componentNames = new Set(components.map((c) => c.name));
const textStyles = new Set((parsed["typography.json"]?.textStyles ?? []).map((s) => s.name));
const effectStyles = new Set((parsed["typography.json"]?.effectStyles ?? []).map((s) => s.name));
const screenNames = new Set(screens.flatMap((s) => [s.name, s.originalName]));
const usedImages = new Map();
const rawHex = new Map();
let hiddenLayers = 0;

function walk(node, where) {
  if (!node) return;
  const path = `${where} › ${node.n}`;
  if (node.text?.style) for (const style of node.text.style.split(" + ")) if (!textStyles.has(style)) fail("G4", `${path}: text style ${style} not in typography.json`);
  if (node.effect && !/^#/.test(node.effect) && !effectStyles.has(node.effect)) fail("G4", `${path}: effect ${node.effect} not in typography.json`);
  for (const key of ["fill", "stroke", "radius", "gap"]) {
    const value = typeof node[key] === "string" ? node[key].split(" ")[0] : null;
    if (value && /^[a-z]+\/[\w-]+$/.test(value) && !variableNames.has(value)) fail("G5", `${path}: ${key} names missing variable ${value}`);
  }
  for (const value of [node.fill, node.stroke?.split(" ")[0], node.text?.color]) if (/^#[0-9a-f]{6,8}$/i.test(value ?? "")) rawHex.set(value.toLowerCase(), (rawHex.get(value.toLowerCase()) ?? 0) + 1);
  if (node.comp) {
    const name = node.comp.split(" {")[0];
    if (screenNames.has(name)) warn("G6", `${path}: screen ${name} embedded as an instance`);
    else if (!componentNames.has(name) && !name.startsWith("icon/")) fail("G6", `${path}: instance of ${name} not in components.json`);
  }
  if (node.image) usedImages.set(node.image, path);
  if (node.opacity === 0) hiddenLayers++;
  for (const kid of node.kids ?? []) walk(kid, path);
}
for (const screen of screens) walk(screen.tree, screen.name);
for (const component of components) for (const variant of component.variants ?? []) walk(variant.tree, component.name);

// G7 screens
const numbers = screens.map((s) => s.number ?? parseInt(s.name, 10));
for (const n of new Set(numbers)) if (numbers.filter((x) => x === n).length > 1) fail("G7", `duplicate screen number ${n}`);
[...numbers].sort((a, b) => a - b).forEach((n, i, all) => i && n !== all[i - 1] + 1 && warn("G7", `numbering jumps ${all[i - 1]} → ${n}`));
for (const screen of screens) {
  const folder = join(DIR, "screens/light", screen.breakpoint ?? "");
  if (!existsSync(join(folder, `${screen.name}.png`))) fail("G7", `${screen.name}: no light screenshot`);
}
if (!existsSync(join(DIR, "screens/dark"))) warn("G7", "no dark screenshots (light-only design)");

// G8 prototype
const prototype = parsed["prototype.json"] ?? {};
for (const flow of prototype.flows ?? []) if (!screenNames.has(flow.screen)) fail("G8", `flow ${flow.name} → unknown screen ${flow.screen}`);
for (const [screen, taps] of Object.entries(prototype.screens ?? {})) {
  for (const tap of taps) if (tap.action === "navigate" && tap.to && !screenNames.has(tap.to)) fail("G8", `${screen}: tap → unknown screen ${tap.to}`);
}
for (const screen of screens) if (!(prototype.screens ?? {})[screen.originalName]?.length) warn("G8", `${screen.name}: no prototype taps`);

// G9 assets — originals no larger than 2× their display size ship as @2x only (warned, see design/README.md).
const photosPath = join(DIR, "photos/photos.json");
const photos = existsSync(photosPath) ? JSON.parse(readFileSync(photosPath, "utf8")).photos : [];
const photoByHash = new Map(photos.map((p) => [p.hash, p]));
for (const [hash, path] of usedImages) {
  const photo = photoByHash.get(hash);
  if (!photo) fail("G9", `${path}: image fill has no photos.json entry`);
  else if (!existsSync(join(DIR, "photos", photo.file))) fail("G9", `${photo.name}: file ${photo.file} missing`);
  else {
    if (!existsSync(join(DIR, "photos", photo.file.replace("@2x", "@3x")))) warn("G9", `${photo.name}: no @3x (original ${photo.original.join("×")})`);
    if (photo.original[0] < photo.size[0]) warn("G9", `${photo.name}: original ${photo.original[0]}px wide, shown at ${photo.size[0]}px`);
  }
}
for (const icon of parsed["icons.json"]?.icons ?? []) {
  if (!icon.component && !icon.custom) fail("G9", `${icon.figma}: no lucide name`);
  if (icon.custom && !existsSync(join(DIR, "icons", `${icon.figma.replace("icon/", "")}.svg`))) fail("G9", `${icon.figma}: custom icon has no SVG`);
}

// G10 raw values
if (rawHex.size) warn("G10", `${[...rawHex.values()].reduce((a, b) => a + b, 0)} layers use raw hex (${rawHex.size} values); mapped to roles in ${THEME}`);
if (hiddenLayers) warn("G10", `${hiddenLayers} layers with opacity 0`);

// Theme map trace: every role value must come from the spec (or be a documented nearest-role mapping).
if (existsSync(THEME)) {
  const theme = JSON.parse(readFileSync(THEME, "utf8"));
  for (const [role, { hex }] of Object.entries(theme.roles)) if (!rawHex.has(hex.toLowerCase())) fail("G10", `${THEME}: ${role} ${hex} is not used anywhere in design/spec`);
  for (const hex of rawHex.keys()) {
    const mapped = Object.values(theme.roles).some((r) => r.hex.toLowerCase() === hex) || theme.nearest?.[hex];
    if (!mapped) warn("G10", `${hex} has no role in ${THEME}`);
  }
}

if (asJson) console.log(JSON.stringify({ pass: !fails.length, fails, warns }, null, 2));
else {
  for (const line of fails) console.log(`FAIL ${line}`);
  for (const line of warns) console.log(`warn ${line}`);
  console.log(`design gate: ${fails.length ? "✗" : "✓"} (${fails.length} FAIL, ${warns.length} warnings)`);
}
process.exit(fails.length ? 1 : 0);
