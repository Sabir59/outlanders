import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/**
 * The admin: create a hike, see it on the site, change its price, show it on Home through a "Hike or trip" block, and
 * hide the price with its Show switch. Screenshots of each admin screen go to test-results/admin/*.png for review,
 * written after the journey so no file changes inside the project while the dev server watches it.
 */

// The home page as seeded: the ready-made sections in the design order, each filled with its design copy on save.
const SEED_ORDER = ["Hero", "WhatsOn", "ClubPath", "WeeklyRhythm", "Moments", "Membership", "GoFurther", "Store", "HowToJoin"];
const seedHome = { root: { props: {} }, content: SEED_ORDER.map((type) => ({ type, props: { id: type + "-seed" } })) };

const ORIGIN = { origin: "http://localhost:3200" };
const CODE = "HIKE-E2E-TRAIL-6";
const SLUG = "e2e-trail-6";
// Next keeps the previous screen mounted but hidden after a navigation, so only visible fields count.
const field = (page: Page, label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true });
const shots = new Map<string, Buffer>();
const shot = async (page: Page, name: string) => void shots.set(name, await page.screenshot({ fullPage: true }));
test.afterAll(() => {
  mkdirSync("test-results/admin", { recursive: true });
  for (const [name, image] of shots) writeFileSync("test-results/admin/" + name + ".png", image);
});

const homeWithBlock = (showPrice: boolean) => ({
  root: { props: {} },
  content: [
    ...seedHome.content,
    {
      type: "Section",
      props: {
        id: "Section-admin-e2e",
        content: [
          { type: "Heading", props: { id: "Heading-admin-e2e", text: "Picked from the admin", level: "h2" } },
          { type: "Activity", props: { id: "Activity-admin-e2e", code: CODE, showPrice } },
          { type: "Activity", props: { id: "Activity-missing-e2e", code: "HIKE-NOT-THERE" } },
        ],
      },
    },
  ],
});

// One sign-in for the whole journey: the login allows 5 attempts per 15 minutes, shared with the other specs.
test("admin: create, edit, reference on a page, show switch", async ({ page, context }) => {
  // One long journey, and its first visits compile the admin, sign-in, Home and editor routes on a cold dev server.
  test.setTimeout(300_000);
  // Every page this journey opens must run without console errors (hydration mismatches included).
  const consoleErrors: string[] = [];
  context.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push((message.page()?.url() ?? "") + " " + message.text().slice(0, 1500));
  });
  await page.setViewportSize({ width: 1440, height: 900 });

  await test.step("signed out, /admin goes to sign-in and comes back after", async () => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin/);
    // Wait for React to own the form (it posts natively before that). Not "networkidle": the dev server's
    // background requests sometimes never settle on a cold start.
    await page.waitForFunction(() => {
      const form = document.querySelector("main form");
      return !!form && Object.keys(form).some((key) => key.startsWith("__react"));
    }, undefined, { timeout: 120_000 });
    await field(page, "Email address").fill("owner@example.com");
    await field(page, "Password").fill("local-test-password-only");
    await page.getByRole("button", { name: "Sign in" }).click();
    // The first request compiles the admin on the dev server.
    await expect(page).toHaveURL(/\/admin$/, { timeout: 60_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Hikes & store" })).toBeVisible();
    await expect(page.getByText("HIKE-SUNDAY-1206")).toBeVisible();
    await shot(page, "list-1440");
    await page.getByRole("navigation", { name: "What to manage" }).getByRole("link", { name: "Store" }).click();
    await expect(page.getByText("SHOP-CLUB-TEE")).toBeVisible();
    await shot(page, "store-list-1440");
  });

  await test.step("a new hike saves as Live with a suggested code, then shows on its page", async () => {
    await page.goto("/admin/activities/new", { waitUntil: "networkidle" });
    await field(page, "Title").fill("E2E Trail 6");
    await field(page, "First day").fill("2027-01-10");
    await field(page, "Place").fill("Margalla Hills");
    await field(page, "How long").fill("4 hours");
    await field(page, "Details line").fill("Margalla Hills · Trail 6 · 4 hours");
    await field(page, "Status").selectOption("published");
    await expect(field(page, "Code")).toHaveValue("HIKE-E2E-TRAIL-0110");
    await field(page, "Code").fill(CODE);
    await field(page, "Page address").fill(SLUG);
    await shot(page, "new-activity-1440");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/activities/${CODE}\\?saved=1$`), { timeout: 60_000 });
    await expect(page.getByText("Saved. The site shows it on the next page load.")).toBeVisible();
    await expect(field(page, "Code")).toBeDisabled();

    const visitor = await context.newPage();
    await visitor.goto(`/hikes/${SLUG}`);
    await expect(visitor.getByRole("heading", { level: 1, name: "E2E Trail 6" })).toBeVisible();
    await visitor.close();
  });

  await test.step("an empty title is refused in the form, not sent", async () => {
    await field(page, "Title").fill("");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Please check the highlighted fields.")).toBeVisible();
    await expect(field(page, "Title")).toHaveAttribute("aria-invalid", "true");
    await field(page, "Title").fill("E2E Trail 6");
  });

  await test.step("a price change reaches the Home block; its Show switch hides it", async () => {
    await field(page, "Price per person (Rs)").fill("4321");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved. The site shows it on the next page load.")).toBeVisible();
    await expect(field(page, "Price per person (Rs)")).toHaveValue("4321");
    await shot(page, "edit-activity-1440");

    const published = await page.request.post("/api/pages", { data: { slug: "home", data: homeWithBlock(true) }, headers: ORIGIN });
    expect(published.status()).toBe(200);
    const visitor = await context.newPage();
    await visitor.goto("/", { waitUntil: "networkidle" });
    const section = visitor.locator("section").filter({ has: visitor.getByRole("heading", { level: 2, name: "Picked from the admin" }) });
    await expect(section.getByRole("link", { name: "E2E Trail 6", exact: true })).toBeVisible();
    await expect(section.getByText("Rs 4,321")).toBeVisible();
    // The block pointing at a code that doesn't exist renders nothing: one row only.
    await expect(section.locator("li")).toHaveCount(1);

    expect((await page.request.post("/api/pages", { data: { slug: "home", data: homeWithBlock(false) }, headers: ORIGIN })).status()).toBe(200);
    await visitor.reload({ waitUntil: "networkidle" });
    await expect(section.getByRole("link", { name: "E2E Trail 6", exact: true })).toBeVisible();
    await expect(section.getByText("Rs 4,321")).toHaveCount(0);
    await visitor.close();
  });

  await test.step("the product form opens with its photos, and the phone layout holds", async () => {
    await page.goto("/admin/products/SHOP-CLUB-TEE");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: /Change photo/ }).first()).toBeVisible();
    await shot(page, "edit-product-1440");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin");
    await shot(page, "list-390");
    await page.goto(`/admin/activities/${CODE}`);
    await shot(page, "edit-activity-390");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  await test.step("the editor links to the admin and back", async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin");
    await page.getByRole("link", { name: "Edit pages" }).click();
    await expect(page).toHaveURL(/\/edit$/, { timeout: 60_000 });
    await expect(page.getByRole("link", { name: "Hikes & store" })).toBeVisible({ timeout: 60_000 });
  });

  // Leave Home as the design's seed for the other specs.
  expect((await page.request.post("/api/pages", { data: { slug: "home", data: seedHome }, headers: ORIGIN })).status()).toBe(200);

  for (const error of consoleErrors) console.log("CONSOLE ERROR " + error);
  expect(consoleErrors).toEqual([]);
});
