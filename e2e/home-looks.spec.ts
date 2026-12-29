import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
  await page.setViewportSize({ width: 1280, height: 900 });
});

test("Home draws the picked looks by default", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/");

  // Postcard: the countdown stamp and the next flight, inside the hero with the map.
  const hero = page.getByLabel("Route");
  await expect(hero.getByText("days to go")).toBeVisible();
  await expect(hero.getByText(/NEXT UP/)).toBeVisible();
  await expect(hero.getByRole("link", { name: "Open flight" })).toBeVisible();
  // Receipt money, gauge, stamps, receipt "who owes whom".
  await expect(page.getByText("BUDGET", { exact: true })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Getting ready overall" })).toBeVisible();
  await expect(page.locator(".lk-passport").first()).toBeVisible();
  await expect(page.locator(".lk-paper")).toHaveCount(2);
  // Sticky notes keep the region, its links and its dismiss buttons.
  await expect(page.getByRole("region", { name: "Reminders" }).locator(".lk-note").first()).toBeVisible();

  // Two-up: money and reminders share a row.
  const money = (await page.locator(".lk-money").boundingBox())!;
  const reminders = (await page.locator(".lk-reminders").boundingBox())!;
  expect(Math.abs(money.y - reminders.y)).toBeLessThanOrEqual(2);
  expect(reminders.x).toBeGreaterThan(money.x);
});

test("today's Home is still selectable", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  const current = { hero: "current", layout: "current", money: "current", reminders: "current", ready: "current", stops: "current", owes: "current" };
  await page.route("**/rest/v1/user_looks**", (route) =>
    route.fulfill({ json: [{ look: { home: current } }], headers: { "access-control-allow-origin": "*" } }),
  );
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Who owes whom" })).toBeVisible();
  await expect(page.locator(".lk-paper, .lk-passport, .lk-note, .lk-postcard, .lk-twoup")).toHaveCount(0);
});

test("viewer: the picked looks add no edit controls", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "viewer" }).install(page);
  await page.goto("/");

  await expect(page.locator(".lk-passport").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Quick add" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Add destinations" })).toHaveCount(0);
});
