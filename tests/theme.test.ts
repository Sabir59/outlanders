import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TEXT_STYLES, cn } from "@/lib/utils";

const theme = JSON.parse(readFileSync(join(process.cwd(), "docs/app/theme.json"), "utf8")) as { textStyles: Record<string, unknown> };
const css = readFileSync(join(process.cwd(), "styles/tokens.generated.css"), "utf8");

describe("theme", () => {
  it("registers every design text style with cn", () => {
    const fromTheme = Object.keys(theme.textStyles).map((name) => name.replace(/\//g, "-"));
    expect([...TEXT_STYLES].sort()).toEqual(fromTheme.sort());
  });

  it("keeps a text style and a text colour together", () => {
    expect(cn("text-body-md text-muted-foreground")).toBe("text-body-md text-muted-foreground");
    expect(cn("text-body-md", "text-title-sm")).toBe("text-title-sm");
  });

  it("is light only: no .dark block and no theme switching", () => {
    expect(css).not.toMatch(/\.dark\s*\{/);
    expect(readFileSync(join(process.cwd(), "components/shared/providers.tsx"), "utf8")).not.toMatch(/next-themes/);
  });
});
