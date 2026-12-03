import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** The building blocks: compose a section from blocks, publish it, see it live; drag a block in; upload a photo. */

const ORIGIN = { origin: "http://localhost:3200" };
async function signIn(page: Page) {
  await page.goto("/sign-in?next=/edit", { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("owner@example.com");
  await page.getByLabel("Password").fill("local-test-password-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/edit$/);
  await expect(page.getByText("Editing: Home")).toBeVisible({ timeout: 60_000 });
}

// Ready-made sections keep their design defaults (filled in on save), so the other editor tests still find them.
const composedPage = {
  root: { props: {} },
  content: [
    { type: "Hero", props: { id: "Hero-e2e" } },
    {
      type: "Section",
      props: {
        id: "Section-e2e",
        background: "forest",
        content: [
          { type: "Heading", props: { id: "Heading-e2e", text: "Winter treks are open", level: "h2" } },
          { type: "Text", props: { id: "Text-e2e", text: "<p>Four weekends in the Galyat, <strong>snow permitting</strong>.</p>" } },
          {
            type: "Columns",
            props: {
              id: "Columns-e2e",
              count: 2,
              column1: [{ type: "Card", props: { id: "Card-a", title: "Miranjani in snow", background: "card", textColor: "foreground" } }],
              column2: [{ type: "Card", props: { id: "Card-b", title: "Mushkpuri sunrise", image: "photo:baltoro", background: "card", textColor: "foreground" } }],
            },
          },
          {
            type: "Stack",
            props: {
              id: "Stack-e2e",
              direction: "horizontal",
              content: [
                { type: "Button", props: { id: "Button-a", label: "See the dates", href: "/hikes", variant: "on-dark" } },
                { type: "Button", props: { id: "Button-b", label: "Ask on WhatsApp", href: "https://wa.me/923001234567", variant: "ghost-light", newTab: true } },
              ],
            },
          },
        ],
      },
    },
    { type: "Image", props: { id: "Image-e2e", image: "photo:homeHero", aspect: "21/9", caption: "Margalla Hills at dusk" } },
    { type: "ClubPath", props: { id: "ClubPath-e2e" } },
  ],
};

type BlockList = { type: string; props: Record<string, unknown> }[];
const sectionBlocks = (data: typeof composedPage) => (data.content[1].props as { content: BlockList }).content;

// One test with steps, so it signs in once: the login allows 5 attempts per 15 minutes, shared with editor.spec.ts.
test("building blocks: publish, render, panels, validation, uploads, drag in", async ({ page, context }) => {
  await signIn(page);

  await test.step("a section built from blocks publishes and renders on the live page", async () => {
  const published = await page.request.post("/api/pages", { data: { slug: "home", data: composedPage }, headers: ORIGIN });
  expect(published.status()).toBe(200);

  const visitor = await context.newPage();
  await visitor.setViewportSize({ width: 1440, height: 900 });
  await visitor.goto("/", { waitUntil: "networkidle" });
  const section = visitor.locator("section").filter({ has: visitor.getByRole("heading", { level: 2, name: "Winter treks are open" }) });
  await expect(section).toBeVisible();
  await expect(section).toHaveCSS("background-color", "rgb(30, 58, 45)");
  await expect(section.getByText("snow permitting")).toHaveCSS("font-weight", "600");
  await expect(section.getByRole("heading", { level: 3, name: "Mushkpuri sunrise" })).toBeVisible();
  await expect(section.getByRole("link", { name: "See the dates" })).toHaveAttribute("href", "/hikes");
  await expect(section.getByRole("link", { name: /Ask on WhatsApp/ })).toHaveAttribute("target", "_blank");
  await expect(visitor.getByText("Margalla Hills at dusk")).toBeVisible();
  await visitor.screenshot({ path: "test-results/screens/blocks-live-1440.png", fullPage: true });
  await visitor.setViewportSize({ width: 390, height: 844 });
  await visitor.screenshot({ path: "test-results/screens/blocks-live-390.png", fullPage: true });

  // The editor shows the same page; selecting a block opens its Content / Style panel.
  await page.reload();
  await expect(page.getByText("Editing: Home")).toBeVisible({ timeout: 60_000 });
  const canvas = page.frameLocator("iframe").first();
  await canvas.getByRole("heading", { name: "Winter treks are open" }).click();
  await expect(page.getByRole("tab", { name: "Style" }).filter({ visible: true }).first()).toBeVisible();
  await page.screenshot({ path: "test-results/screens/blocks-editor-content.png" });
  await page.getByRole("tab", { name: "Style" }).filter({ visible: true }).first().click();
  await page.screenshot({ path: "test-results/screens/blocks-editor-style.png" });
  });

  await test.step("bad block values are refused by the save route", async () => {
  const withScript = structuredClone(composedPage);
  sectionBlocks(withScript)[1].props.text = '<p onclick="alert(1)">hi</p>';
  expect((await page.request.post("/api/pages", { data: { slug: "home", data: withScript }, headers: ORIGIN })).status()).toBe(400);

  // The hero already holds the page's H1.
  const twoH1 = structuredClone(composedPage);
  sectionBlocks(twoH1)[0].props.level = "h1";
  const response = await page.request.post("/api/pages", { data: { slug: "home", data: twoH1 }, headers: ORIGIN });
  expect(response.status()).toBe(400);
  expect((await response.json()).message).toContain("only one H1");
  });

  await test.step("photos upload, list and serve; a fake image is refused", async () => {
  // What the browser sends after shrinking: a WebP under 200 KB.
  const photo = readFileSync("assets/photos/first-light-trail-3.webp");
  const upload = await page.request.post("/api/media", {
    headers: ORIGIN,
    multipart: { file: { name: "trail.webp", mimeType: "image/webp", buffer: photo } },
  });
  expect(upload.status()).toBe(201);
  const { src } = (await upload.json()) as { src: string };
  expect(src).toMatch(/^\/media\/[0-9a-f-]{36}\.webp$/);

  const served = await page.request.get(src);
  expect(served.status()).toBe(200);
  expect(served.headers()["content-type"]).toBe("image/webp");

  // Over 200 KB is refused: only the editor's shrunk files get in.
  const large = await page.request.post("/api/media", {
    headers: ORIGIN,
    multipart: { file: { name: "big.jpg", mimeType: "image/jpeg", buffer: readFileSync("design/photos/gallery-hero@2x.jpg") } },
  });
  expect(large.status()).toBe(400);
  expect((await (await page.request.get("/api/media")).json()).items[0].src).toBe(src);

  const fake = await page.request.post("/api/media", {
    headers: ORIGIN,
    multipart: { file: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>") } },
  });
  expect(fake.status()).toBe(400);
  // A path outside the media folder never reaches the disk (Next refuses it, or the name check does).
  expect([400, 404]).toContain((await page.request.get("/media/..%2F..%2Fpackage.json")).status());
  });

  await test.step("drag a Heading from the Insert panel onto the page", async () => {
  await page.reload();
  await expect(page.getByText("Editing: Home")).toBeVisible({ timeout: 60_000 });
  const canvas = page.frameLocator("iframe").first();
  await expect(canvas.getByRole("heading", { name: "Winter treks are open" })).toBeVisible({ timeout: 60_000 });
  const before = await canvas.locator("h2").count();

  const source = page.getByText("Heading", { exact: true }).filter({ visible: true }).first();
  const iframe = page.locator("iframe").first();
  await expect(iframe).toBeVisible();
  const frameBox = (await iframe.boundingBox())!;
  const sourceBox = (await source.boundingBox())!;
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(sourceBox.x + 40, sourceBox.y + 10, { steps: 5 });
  await page.mouse.move(frameBox.x + frameBox.width / 2, frameBox.y + 120, { steps: 25 });
  await page.waitForTimeout(300);
  await page.mouse.up();

  await expect.poll(() => canvas.locator("h2").count(), { timeout: 10_000 }).toBeGreaterThan(before);
  await page.screenshot({ path: "test-results/screens/blocks-editor-dropped.png" });
  });
});
