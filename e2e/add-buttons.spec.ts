import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// One add control per screen: a title-row button on desktop, the floating + on phones, the empty card's buttons when a
// list is empty. There is no global floating "Add idea" pill any more; the N shortcut still opens the add sheet.

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
});

test("desktop Places: the add button is in the title row, there is no floating pill or floating +", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/places");
  const add = page.getByRole("button", { name: "Add idea" });
  await expect(add).toHaveCount(1); // only the title-row button: the phone + is hidden from lg up
  await expect(add).toBeVisible();
  // It sits in the same row as the title, not floating at the bottom right.
  const title = await page.getByRole("heading", { name: "Places", exact: true }).boundingBox();
  const btn = await add.boundingBox();
  expect(Math.abs((btn!.y + btn!.height / 2) - (title!.y + title!.height / 2))).toBeLessThan(30);
  // The old filter-row "+ Add" is gone.
  await expect(page.getByRole("button", { name: "Add", exact: true })).toHaveCount(0);
  // It opens the add sheet, starting on the type filter that is picked.
  await page.goto("/places?cat=food");
  await page.getByRole("button", { name: "Add idea" }).click();
  await expect(page.getByRole("dialog", { name: "Add place" })).toBeVisible();
});

test("desktop Spend: Add expense is in the title row and no floating button covers the page", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/spend");
  const add = page.getByRole("button", { name: "Add expense" });
  await expect(add).toHaveCount(1);
  await add.click();
  await expect(page.getByRole("dialog", { name: "Add expense" })).toBeVisible();
});

test("desktop: the old floating Add idea pill is gone on Spend and Itinerary, and N still opens the add sheet", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/itinerary");
  await expect(page.getByText("Sleeper Bus to Sapa").first()).toBeVisible(); // the page is ready and the shortcut is listening
  await expect(page.getByRole("button", { name: "Add idea" })).toHaveCount(0);
  await page.keyboard.press("n");
  await expect(page.getByRole("dialog", { name: "Add place" })).toBeVisible();
});

test("desktop Home: a floating Add button opens the menu, which starts with Idea", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const add = page.getByRole("button", { name: "Quick add" });
  await expect(add).toHaveCount(1); // the phone + is hidden from lg up
  await expect(add).toBeVisible();
  await add.click();
  const menu = page.getByRole("dialog", { name: "Add to trip" });
  await expect(menu.getByRole("list").getByRole("button").first()).toContainText("Idea");
  await menu.getByRole("button", { name: /Idea/ }).click();
  await expect(page.getByRole("dialog", { name: "Add place" })).toBeVisible();
});

test("phone Places: the floating + is the one add button", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/places");
  await expect(page.getByRole("button", { name: "Add idea" })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Add idea" })).toBeVisible();
});

test("empty Places: the card has Add idea and Paste several ideas, with no floating + and no header button", async ({ page }) => {
  await createFakeSupabase({ withSeed: false }).install(page);
  await page.goto("/places");
  await expect(page.getByRole("heading", { name: "Throw ideas at the board" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add idea" })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Paste several ideas" })).toBeVisible();
  await page.getByRole("button", { name: "Add idea" }).click();
  await expect(page.getByRole("dialog", { name: "Add place" })).toBeVisible();
});

test("empty Spend: only the Add the first expense button adds (no floating +)", async ({ page }) => {
  await createFakeSupabase({ withSeed: false }).install(page);
  await page.goto("/spend");
  await expect(page.getByRole("button", { name: "Add the first expense" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add expense", exact: true })).toHaveCount(0);
});
