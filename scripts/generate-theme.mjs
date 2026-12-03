// Compiles docs/app/theme.json (roles traced to design/spec) into styles/tokens.generated.css and design/spec/tokens.json.
// `--check` fails when the committed output is stale, a role is missing, or a configured pair misses WCAG AA.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const THEME = "docs/app/theme.json";
const CSS_OUT = "styles/tokens.generated.css";
const JSON_OUT = "design/spec/tokens.json";
const REQUIRED_ROLES = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "border", "input", "ring",
];
const MINIMUM = { text: 4.5, large: 3, ui: 3 };

const theme = JSON.parse(readFileSync(THEME, "utf8"));
const check = process.argv.includes("--check");
const rem = (px) => `${+(px / 16).toFixed(4)}rem`;
const utilityName = (name) => name.replaceAll("/", "-");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function buildCss() {
  const roles = Object.entries(theme.roles);
  const lines = [
    "/*",
    " * GENERATED — don't edit. Rewritten by scripts/generate-theme.mjs from docs/app/theme.json (values traced to design/spec).",
    " * Light only: the design has no dark theme. A dark design adds a `.dark` block here and nothing else changes.",
    " */",
    "",
    "@theme inline {",
    ...roles.map(([role]) => `  --color-${role}: var(--${role});`),
    `  --font-sans: var(${theme.fonts.body.cssVariable});`,
    `  --font-heading: var(${theme.fonts.heading.cssVariable});`,
    ...Object.entries(theme.radius).map(([name, px]) => `  --radius-${name}: ${rem(px)};`),
    ...Object.entries(theme.shadows ?? {}).map(([name, value]) => `  --shadow-${name}: ${value};`),
    ...Object.entries(theme.containers ?? {}).map(([name, px]) => `  --container-${name}: ${rem(px)};`),
    "}",
    ...Object.entries(theme.zIndex ?? {}).flatMap(([name, value]) => ["", `@utility z-${name} {`, `  z-index: ${value};`, "}"]),
    "",
    ":root {",
    `  --radius: ${rem(theme.radius.lg)};`,
    ...roles.map(([role, { hex }]) => `  --${role}: ${hex};`),
    "}",
  ];
  for (const [name, style] of Object.entries(theme.textStyles)) {
    lines.push(
      "",
      `@utility text-${utilityName(name)} {`,
      `  font-family: var(--font-${style.font === "heading" ? "heading" : "sans"});`,
      `  font-size: ${rem(style.size)};`,
      `  line-height: ${rem(style.lineHeight)};`,
      `  font-weight: ${style.weight};`,
      `  letter-spacing: ${style.letterSpacing ? `${+(style.letterSpacing / style.size).toFixed(4)}em` : "0"};`,
      ...(style.textCase === "UPPER" ? ["  text-transform: uppercase;"] : []),
      "}",
    );
  }
  return `${lines.join("\n")}\n`;
}

function buildJson() {
  const roles = Object.fromEntries(Object.entries(theme.roles).map(([role, { hex }]) => [role, { light: { hex } }]));
  return `${JSON.stringify({ section: "tokens (generated)", source: THEME, roles }, null, 2)}\n`;
}

const problems = [];
const warnings = [];
for (const role of REQUIRED_ROLES) if (!theme.roles[role]) problems.push(`missing role: ${role}`);
// A fourth entry is an accepted, documented deviation: reported as a warning, never silently passed.
for (const [fg, bg, kind, accepted] of theme.contrast) {
  const ratio = contrast(theme.roles[fg].hex, theme.roles[bg].hex);
  if (ratio >= MINIMUM[kind]) continue;
  const message = `contrast ${fg} on ${bg}: ${ratio.toFixed(2)} < ${MINIMUM[kind]} (${kind})`;
  if (accepted) warnings.push(`${message} — accepted: ${accepted}`);
  else problems.push(message);
}

const css = buildCss();
const json = buildJson();
if (check) {
  if (!existsSync(CSS_OUT) || readFileSync(CSS_OUT, "utf8") !== css) problems.push(`${CSS_OUT} is stale: run node scripts/generate-theme.mjs`);
  if (!existsSync(JSON_OUT) || readFileSync(JSON_OUT, "utf8") !== json) problems.push(`${JSON_OUT} is stale: run node scripts/generate-theme.mjs`);
} else {
  writeFileSync(CSS_OUT, css);
  if (existsSync("design/spec")) writeFileSync(JSON_OUT, json);
}

for (const warning of warnings) console.warn(`  WARN ${warning}`);
if (problems.length) {
  console.error(`theme check: ✗\n${problems.map((p) => `  FAIL ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(check ? "theme check: ✓" : `theme generated: ${CSS_OUT}`);
