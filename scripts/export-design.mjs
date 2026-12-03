// Phase 0 exporter: pulls the Figma page through the local AI Executor bridge into design/ (handoff §4).
// Usage: node scripts/export-design.mjs   (the plugin must be running in the Figma file)
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BRIDGE = process.env.FIGMA_BRIDGE_URL ?? "http://localhost:8787/command";
const FILE = { name: "trekking hiking", key: "CfCcFx7gB2w6bjjnSBOocW", page: "14008:573" };
const EXPORTED_WITH = "Figma AI Bridge Executor (scripts/export-design.mjs)";
const OUT = "design";

const SCREENS = [
  { id: "14014:4429", name: "01 H01 Home" },
  { id: "14042:436", name: "02 G01 Gallery" },
  { id: "14042:581", name: "03 G02 Gallery Lightbox" },
  { id: "14046:613", name: "04 S01 Product" },
];
// The "O/" library is the one the screens instance; the older "Components" frame (14008:583) is unused.
const COMPONENT_FRAMES = ["14014:3858", "14018:4968"];

async function command(type, params = {}) {
  const response = await fetch(BRIDGE, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type, params }),
  });
  const body = await response.json();
  if (!body.ok) throw new Error(`${type} ${JSON.stringify(params)}: ${body.error}`);
  return body.result;
}

const meta = (section) => ({ section, file: FILE.name, fileKey: FILE.key, exportedWith: EXPORTED_WITH, exportedAt: new Date().toISOString() });
const write = (path, data) => {
  mkdirSync(join(OUT, path, ".."), { recursive: true });
  writeFileSync(join(OUT, path), `${JSON.stringify(data, null, 2)}\n`);
};
const slug = (text) => text.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Copies font family, weight, size, line height and tracking from the document state onto the compact tree. */
function mergeText(tree, state) {
  if (!tree || !state) return;
  if (tree.t === "text" && state.fontName) {
    tree.text = {
      ...tree.text,
      font: {
        family: state.fontName.family,
        style: state.fontName.style,
        weight: state.fontName.variationSettings?.wght,
        size: state.fontSize,
        lineHeight: state.lineHeight?.unit === "PIXELS" ? state.lineHeight.value : null,
        letterSpacing: state.letterSpacing?.unit === "PIXELS" ? Math.round(state.letterSpacing.value * 100) / 100 : state.letterSpacing?.value ?? 0,
        textCase: state.textCase,
      },
    };
  }
  (tree.kids ?? []).forEach((kid, index) => mergeText(kid, state.children?.[index]));
}

async function fullTree(id) {
  const { tree, ...rest } = await command("GET_SCREEN_TREE", { id });
  const state = await command("GET_DOCUMENT_STATE", { id, depth: 40, fields: ["text"], maxChars: 2_000_000 });
  mergeText(tree, state.node);
  return { ...rest, tree };
}

async function main() {
  rmSync(OUT, { recursive: true, force: true });

  const variables = await command("GET_VARIABLES");
  const collections = {};
  for (const collection of variables.collections) {
    const vars = {};
    for (const variable of collection.variables) {
      const [mode, entry] = Object.entries(variable.valuesByMode)[0];
      vars[variable.name] = { type: variable.type, value: entry.value, ...(entry.alias && { alias: entry.alias }), code: variable.codeSyntax?.WEB, mode };
    }
    collections[collection.name] = { modes: collection.modes.map((m) => m.name), variables: vars };
  }
  write("spec/tokens.light.json", { ...meta("tokens"), collections });

  const styles = await command("GET_STYLES");
  write("spec/typography.json", { ...meta("typography"), ...styles });

  const components = [];
  for (const frame of COMPONENT_FRAMES) {
    const state = await command("GET_DOCUMENT_STATE", { id: frame, depth: 2 });
    for (const child of state.node.children ?? []) {
      const nodes = child.type === "COMPONENT" ? [child] : (child.children ?? []).filter((c) => c.type === "COMPONENT");
      for (const node of nodes) {
        const tree = await fullTree(node.id);
        components.push({ name: node.name, id: node.id, description: "", props: {}, variants: [{ variant: "default", tree: tree.tree }] });
      }
    }
  }
  write("spec/components.json", { ...meta("components"), components });

  const screens = [];
  for (const [index, screen] of SCREENS.entries()) {
    const tree = await fullTree(screen.id);
    screens.push({ number: index + 1, name: screen.name, originalName: tree.originalName ?? tree.name, id: screen.id, breakpoint: "desktop", tree: tree.tree });
  }
  write(`spec/screens-01-${String(SCREENS.length).padStart(2, "0")}.json`, { ...meta("screens"), range: [1, SCREENS.length], screens });

  write("spec/prototype.json", { ...meta("prototype"), ...(await command("GET_PROTOTYPE", { pageId: FILE.page })) });
  const icons = await command("GET_ICON_COMPONENTS");
  write("spec/icons.json", { ...meta("icons"), library: "lucide-react", icons: icons.icons });

  for (const screen of SCREENS) {
    const png = await command("EXPORT_NODE", { id: screen.id, format: "PNG", scale: 1 });
    mkdirSync(join(OUT, "screens/light/desktop"), { recursive: true });
    copyFileSync(png.path, join(OUT, "screens/light/desktop", `${screen.name}.png`));
  }

  const photos = new Map();
  for (const screen of SCREENS) {
    const fills = await command("FIND_IMAGE_FILLS", { id: screen.id });
    for (const node of fills.nodes) {
      // Generic layer names ("Image", "Hero") take their parent's or screen's name so files stay readable.
      const path = node.path.split(" › ");
      const label = /^(image|hero)$/i.test(node.name) ? `${path.length > 2 ? path.at(-2) : screen.name.slice(7)} ${node.name}` : node.name;
      const entry = photos.get(node.imageHash) ?? { hash: node.imageHash, name: slug(label.replace(/^(photo|image|product) \/ /i, "")), size: [0, 0], usedIn: [] };
      entry.size = [Math.max(entry.size[0], Math.round(node.w)), Math.max(entry.size[1], Math.round(node.h))];
      entry.usedIn.push(`${screen.name} › ${node.path.split(" › ").slice(1).join(" › ")}`);
      photos.set(node.imageHash, entry);
    }
  }
  const taken = new Set();
  mkdirSync(join(OUT, "photos"), { recursive: true });
  for (const entry of photos.values()) {
    let name = entry.name || "photo";
    for (let n = 2; taken.has(name); n++) name = `${entry.name}-${n}`;
    taken.add(name);
    entry.name = name;
    const bytes = await command("GET_IMAGE_BYTES", { hash: entry.hash });
    entry.original = [bytes.width, bytes.height];
    entry.file = `${name}@2x.jpg`;
    copyFileSync(bytes.path, join(OUT, "photos", entry.file));
  }
  write("photos/photos.json", { ...meta("photos"), photos: [...photos.values()] });

  console.log(`tokens: ${Object.values(collections).reduce((n, c) => n + Object.keys(c.variables).length, 0)} · text styles: ${styles.textStyles?.length ?? 0} · components: ${components.length} · screens: ${screens.length} · photos: ${photos.size}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
