import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

const card = (page: import("@playwright/test").Page, title: string) => page.getByRole("heading", { name: title, exact: true });

test("phone Home: three tabs under the numbers, one group of cards at a time", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "Trip" })).toBeChecked();
  // Trip: stops. The other groups are hidden.
  await expect(card(page, "Stops")).toBeVisible();
  await expect(card(page, "Reminders")).toBeHidden();
  await expect(card(page, "Planned vs spent")).toBeHidden();
  await expect(card(page, "Getting ready")).toBeHidden();
  // The budget numbers stay on every tab.
  await expect(page.getByText("Budget", { exact: true }).first()).toBeVisible();

  await page.getByRole("radio", { name: "Money" }).click();
  await expect(page).toHaveURL(/tab=money/);
  await expect(card(page, "Planned vs spent")).toBeVisible();
  await expect(card(page, "Where the money went")).toBeVisible();
  await expect(card(page, "Who owes whom")).toBeVisible();
  await expect(card(page, "Stops")).toBeHidden();
  await expect(page.getByText("Budget", { exact: true }).first()).toBeVisible();

  await page.getByRole("radio", { name: "Prep" }).click();
  await expect(card(page, "Reminders")).toBeVisible();
  await expect(card(page, "Getting ready")).toBeVisible();
  await expect(card(page, "Who owes whom")).toBeHidden();

  await page.getByRole("radio", { name: "Trip" }).click();
  await expect(page).not.toHaveURL(/tab=/);
});

test("phone Home: a deep link opens the right tab", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/?tab=prep");
  await expect(page.getByRole("radio", { name: "Prep" })).toBeChecked();
  await expect(card(page, "Getting ready")).toBeVisible();
});

test("desktop Home: every card shows and there is no tab bar", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "Money" })).toBeHidden();
  for (const t of ["Stops", "Reminders", "Planned vs spent", "Where the money went", "Getting ready", "Who owes whom"]) {
    await expect(card(page, t)).toBeVisible();
  }
});

test("phone Home: the trip chip sits inside the map, level with the settings button", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/");
  const hero = page.getByLabel("Route");
  const chip = page.getByRole("button", { name: "Switch trip" });
  const settings = page.getByRole("link", { name: "Trip settings" });
  await expect(chip).toBeVisible();
  const h = (await hero.boundingBox())!;
  const c = (await chip.boundingBox())!;
  const s = (await settings.boundingBox())!;
  // Fully inside the map, with the same inset from the top as the settings button.
  expect(c.y).toBeGreaterThanOrEqual(h.y + 8);
  expect(c.y + c.height).toBeLessThanOrEqual(h.y + h.height);
  expect(Math.abs(c.y - s.y)).toBeLessThanOrEqual(2);
  expect(c.x).toBeGreaterThanOrEqual(h.x + 12);
  expect(c.x + c.width).toBeLessThan(s.x);
});
