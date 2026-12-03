import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Crawl from `/`, then check every page found: no 404, no serious axe findings, no sideways scroll at 320 px. */

const EXTRA_ROUTES = ["/sign-in"];
const SKIP = [/^\/edit/, /^\/api\//];

async function crawl(baseURL: string, request: import("@playwright/test").APIRequestContext) {
  const seen = new Set<string>();
  const queue = ["/", ...EXTRA_ROUTES];
  const broken: string[] = [];
  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);
    const response = await request.get(path);
    const html = await response.text();
    if (response.status() >= 400 || html.includes("NEXT_HTTP_ERROR_FALLBACK;404")) {
      broken.push(`${path} → ${response.status()}`);
      continue;
    }
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      const url = new URL(match[1].replaceAll("&amp;", "&"), baseURL);
      if (url.origin !== new URL(baseURL).origin) continue;
      if (/\.(css|js|png|jpg|jpeg|webp|svg|ico|xml|txt|woff2?)$/.test(url.pathname) || url.pathname.startsWith("/_next")) continue;
      const target = url.pathname + url.search;
      if (!SKIP.some((pattern) => pattern.test(url.pathname)) && !seen.has(target)) queue.push(target);
    }
  }
  return { pages: [...seen].filter((path) => !broken.some((entry) => entry.startsWith(`${path} `))), broken };
}

let pages: string[] = [];

test.beforeAll(async ({ request, baseURL }) => {
  const result = await crawl(baseURL!, request);
  expect(result.broken, "broken internal links").toEqual([]);
  pages = result.pages;
});

test("every internal link resolves", () => {
  expect(pages.length).toBeGreaterThan(15);
});

test("no serious or critical accessibility findings", async ({ page }) => {
  test.setTimeout(pages.length * 30_000);
  const findings: string[] = [];
  for (const path of pages.filter((path) => !path.includes("?") || path.startsWith("/?"))) {
    await page.goto(path, { waitUntil: "networkidle" });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const violation of violations.filter((item) => item.impact === "serious" || item.impact === "critical")) {
      findings.push(`${path}: ${violation.id} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(" ")}`);
    }
  }
  expect(findings).toEqual([]);
});

test("no horizontal scroll at 320 px", async ({ page }) => {
  test.setTimeout(pages.length * 20_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const overflowing: string[] = [];
  for (const path of pages.filter((path) => !path.includes("?"))) {
    await page.goto(path, { waitUntil: "networkidle" });
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    if (width > 320) overflowing.push(`${path}: ${width}px`);
  }
  expect(overflowing).toEqual([]);
});

for (const width of [390, 768, 1440]) {
  test(`screenshots at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/hikes", "/store/outlanders-club-tee", "/gallery", "/help", "/bag", "/sign-in"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await page.screenshot({ path: `test-results/screens/${width}${path === "/" ? "/home" : path.replaceAll("/", "_")}.png`, fullPage: true });
    }
  });
}
