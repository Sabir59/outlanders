import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SOURCE_DIRS = ["app", "api", "hooks", "context", "features", "components", "content", "lib"];

function listFiles(dir: string): string[] {
  const absolute = join(ROOT, dir);
  try {
    statSync(absolute);
  } catch {
    return [];
  }
  return readdirSync(absolute, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .map((file) => join(dir, file).split(sep).join("/"));
}

const sourceFiles = SOURCE_DIRS.flatMap(listFiles);
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const hasUseClient = (code: string) => /^\s*["']use client["']/.test(code);

// Matches ml-2, md:-mt-1, left-0, text-left, border-r-2, rounded-tl-md, space-x-2, float-left …
export const PHYSICAL_CLASS =
  /(?<![\w-])-?(?:(?:m|mx|my|mt|mb|ml|mr|pl|pr|space-x|space-y)-(?=[\w\[(.-])|(?:left|right)-(?=[\d\[(-]|px(?![\w-])|full(?![\w-])|auto(?![\w-]))|text-(?:left|right)(?![\w-])|border-(?:l|r)(?:-|(?![\w-]))|rounded-(?:l|r|tl|tr|bl|br)(?:-|(?![\w-]))|float-(?:left|right)(?![\w-]))/;

// Matches bg-red-500, text-white, border-gray-200, from-pink-500, bg-[#1E293B] …
export const PALETTE_CLASS =
  /(?<![\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|shadow|decoration|accent|caret)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?(?![\w-])|-\[#[0-9a-fA-F]{3,8}\]/;

/** Class strings only: className="…", cn(…), cva(…) and clsx(…) string literals. */
function classStrings(code: string): string[] {
  const strings: string[] = [];
  for (const match of code.matchAll(/className=["']([^"']*)["']/g)) strings.push(match[1]);
  for (const call of code.matchAll(/\b(?:cn|cva|clsx)\(([\s\S]*?)\)\s*[;,}\n]/g)) {
    for (const literal of call[1].matchAll(/["'`]([^"'`]*)["'`]/g)) strings.push(literal[1]);
  }
  return strings;
}

describe("reference regexes", () => {
  it.each(["ml-2", "md:-mt-1", "left-0", "text-left", "border-r-2", "rounded-tl-md", "space-x-2", "float-left"])(
    "flags physical class %s",
    (cls) => expect(PHYSICAL_CLASS.test(cls)).toBe(true),
  );
  it.each(["ms-2", "ps-4", "start-0", "text-start", "border-s", "rounded-s-md", "gap-2"])("allows logical class %s", (cls) =>
    expect(PHYSICAL_CLASS.test(cls)).toBe(false),
  );
  it.each(["bg-red-500", "text-white", "border-gray-200", "from-pink-500", "bg-[#1E293B]"])("flags palette %s", (cls) =>
    expect(PALETTE_CLASS.test(cls)).toBe(true),
  );
  it.each(["bg-primary", "text-muted-foreground", "border-border", "ring-ring/50"])("allows token %s", (cls) =>
    expect(PALETTE_CLASS.test(cls)).toBe(false),
  );
});

describe("architecture", () => {
  it("keeps routes thin", () => {
    const routes = sourceFiles.filter((file) => /^app\/.*(page|layout|loading|not-found)\.tsx$/.test(file));
    for (const file of routes) {
      const code = read(file);
      expect(hasUseClient(code), `${file}: "use client"`).toBe(false);
      expect(code, file).not.toMatch(/\buse(State|Effect)\(|localStorage|\bfetch\(|from ["']@\/api\//);
    }
  });

  it("keeps client directives off server-safe modules", () => {
    const serverSafe = sourceFiles.filter(
      (file) =>
        /^(api|lib|content)\//.test(file) ||
        /^features\/[^/]+\/(schemas|types)\//.test(file) ||
        /^hooks\/api\/[^/]+\/queries\.ts$/.test(file),
    );
    for (const file of serverSafe) expect(hasUseClient(read(file)), file).toBe(false);
  });

  it("reads process.env only in the env modules", () => {
    for (const file of sourceFiles) {
      if (file === "lib/env.ts" || file === "lib/env.server.ts") continue;
      expect(read(file), file).not.toMatch(/process\.env/);
    }
  });

  it("starts server-only modules with the server-only import", () => {
    const serverOnly = sourceFiles.filter((file) => /next\/headers/.test(read(file)) || file === "lib/env.server.ts" || file.startsWith("lib/auth/"));
    for (const file of serverOnly) expect(read(file), file).toMatch(/^import ["']server-only["']/m);
  });

  it("keeps fetch out of features and components", () => {
    for (const file of sourceFiles.filter((file) => /^(features|components)\//.test(file))) {
      expect(read(file), file).not.toMatch(/\bfetch\(/);
    }
  });

  it("keeps browser storage out of everything but context", () => {
    for (const file of sourceFiles.filter((file) => !file.startsWith("context/"))) {
      expect(read(file), file).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
    }
  });

  it("uses no palette colours or literal hex in class strings", () => {
    for (const file of sourceFiles) {
      for (const cls of classStrings(read(file))) expect(PALETTE_CLASS.test(cls), `${file}: ${cls}`).toBe(false);
    }
  });

  it("uses no physical margin, direction or space-x/y classes", () => {
    for (const file of sourceFiles) {
      for (const cls of classStrings(read(file))) {
        const withoutSanctioned = file === "components/shared/container.tsx" ? cls.replace(/(?<![\w-])mx-auto(?![\w-])/g, "") : cls;
        expect(PHYSICAL_CLASS.test(withoutSanctioned), `${file}: ${cls}`).toBe(false);
      }
    }
  });

  it("keeps features out of each other's internals", () => {
    for (const file of sourceFiles.filter((file) => file.startsWith("features/"))) {
      const ownFeature = file.split("/")[1];
      for (const match of read(file).matchAll(/from ["']@\/features\/([^/"']+)/g)) {
        expect(match[1], `${file} imports features/${match[1]}`).toBe(ownFeature);
      }
    }
  });

  it("imports Radix only in components/ui and the providers file", () => {
    for (const file of sourceFiles) {
      if (file.startsWith("components/ui/") || file === "components/shared/providers.tsx") continue;
      expect(read(file), file).not.toMatch(/from ["'](radix-ui|@radix-ui\/)/);
    }
  });

  it("never uses dangerouslySetInnerHTML", () => {
    for (const file of sourceFiles) expect(read(file), file).not.toMatch(/dangerouslySetInnerHTML/);
  });

  it("defines every theme role in both :root and .dark", () => {
    const css = readFileSync(join(ROOT, "styles/tokens.generated.css"), "utf8");
    const roles = (block: string) =>
      new Set([...(css.match(new RegExp(`${block}\\s*\\{([^}]*)\\}`))?.[1] ?? "").matchAll(/--([\w-]+):/g)].map((match) => match[1]));
    const light = roles(":root");
    const dark = roles("\\.dark");
    light.delete("radius");
    if (dark.size === 0) return; // light-only design
    expect([...light].filter((role) => !dark.has(role))).toEqual([]);
  });
});

describe("test inventory", () => {
  it("scans real files", () => expect(sourceFiles.length).toBeGreaterThan(5));
});
