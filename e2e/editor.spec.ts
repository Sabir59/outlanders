import { expect, test } from "@playwright/test";

/** The page-builder journey from STACK-RECIPES: sign in → change a heading → publish → the public page shows it. */

test("the editor is behind the owner login", async ({ page, request }) => {
  await page.goto("/edit");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fedit$/);
  const publish = await request.post("/api/pages", { data: { slug: "home", data: { content: [] } }, headers: { origin: "http://localhost:3200" } });
  expect(publish.status()).toBe(401);
});

test("a wrong password gets one generic message", async ({ page }) => {
  await page.goto("/sign-in", { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("owner@example.com");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("That email and password don’t match.");
  await expect(page.getByLabel("Password")).toHaveValue("");
});

test("sign in, edit the hero, publish, see it live", async ({ page, context }) => {
  const highlight = `Belong. ${Date.now().toString().slice(-4)}`;
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text().slice(0, 2500));
  });
  test.info().annotations.push({ type: "console errors", description: "see end of test" });

  await page.goto("/sign-in?next=/edit", { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("owner@example.com");
  await page.getByLabel("Password").fill("local-test-password-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/edit$/);
  await expect(page.getByText("Editing: Home")).toBeVisible({ timeout: 60_000 });

  // Select the hero in Puck's outline, then edit its field.
  const canvas = page.frameLocator("iframe").first();
  await canvas.getByRole("heading", { level: 1 }).click();
  // Puck mounts the fields panel twice (desktop and compact layouts); use the one on screen.
  const field = page.locator('input[name="highlight"]:visible').first();
  await expect(field).toBeVisible();
  await field.fill(highlight);

  // Builder-style: click a section's text on the canvas and type; the side panel follows.
  const clubHeading = canvas.getByText("A community of people who go outside.", { exact: true });
  await clubHeading.scrollIntoViewIfNeeded();
  await clubHeading.hover();
  await clubHeading.click();
  await page.keyboard.press("End");
  await page.keyboard.type(" Together.");
  await expect(page.locator('textarea[name="title"]:visible').first()).toHaveValue("A community of people who go outside. Together.");
  await page.screenshot({ path: "test-results/screens/editor.png" });

  await page.getByText("Publish", { exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByText("Published. The live page shows your changes now.")).toBeVisible();

  const visitor = await context.newPage();
  await visitor.goto("/");
  await expect(visitor.getByRole("heading", { level: 1 })).toContainText(highlight);
  await expect(visitor.getByRole("heading", { level: 2, name: "A community of people who go outside. Together." })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  // Generous: the dev server compiles the sign-out route on first use.
  await expect(page).toHaveURL(/\/$/, { timeout: 45_000 });
  await page.goto("/edit");
  await expect(page).toHaveURL(/\/sign-in/);
  expect(consoleErrors, "browser console errors").toEqual([]);
});
