import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// The admin's Google switches (Settings > App) and the wide-screen layouts that shipped with them.

test("the admin switches Discover off, and the tab goes away for the app", async ({ page }) => {
  const calls: string[] = [];
  await page.route("**/api/places/**", (r) => {
    calls.push(r.request().url());
    return r.fulfill({ json: { places: [] } });
  });
  const fake = createFakeSupabase({ withSeed: true, role: "owner" });
  await fake.install(page);
  await page.goto("/settings?tab=app");
  const discover = page.getByRole("switch", { name: "Discover tab" });
  await expect(discover).toHaveAttribute("aria-checked", "true");
  await discover.click();
  await expect(discover).toHaveAttribute("aria-checked", "false");
  await expect.poll(() => fake.tables.get("app_settings")?.[0]?.discover_enabled).toBe(false);
  await expect(page.getByRole("switch", { name: "Google photos" })).toHaveAttribute("aria-checked", "true");

  await page.goto("/places");
  await expect(page.getByRole("heading", { name: "Places", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("radio", { name: "Discover" })).toHaveCount(0);
});

test("an old Discover address shows the board while Discover is off", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true, role: "owner" });
  fake.tables.set("app_settings", [{ id: "app", discover_enabled: false }]);
  await fake.install(page);
  await page.goto("/places?tab=discover");
  await expect(page.getByRole("radio", { name: "Discover" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Confirm place/ }).first()).toBeVisible();
});

test("a failed save puts the switch back", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.route(/\/rest\/v1\/app_settings/, (r) =>
    r.request().method() === "PATCH" ? r.fulfill({ json: [], headers: { "access-control-allow-origin": "*" } }) : r.fallback(),
  );
  await page.goto("/settings?tab=app");
  const photos = page.getByRole("switch", { name: "Google photos" });
  await photos.click();
  await expect(page.getByText("Couldn't change the setting")).toBeVisible();
  await expect(photos).toHaveAttribute("aria-checked", "true");
});

test("without the settings table everything stays on and the switches say so", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.route(/\/rest\/v1\/app_settings/, (r) =>
    r.fulfill({ status: 404, json: { code: "PGRST205", message: "not found" }, headers: { "access-control-allow-origin": "*" } }),
  );
  await page.goto("/settings?tab=app");
  await expect(page.getByText(/Couldn't load these switches/)).toBeVisible();
  await expect(page.getByRole("switch", { name: "Discover tab" })).toBeDisabled();
  await page.goto("/places");
  await expect(page.getByRole("radio", { name: "Discover" })).toBeVisible();
});

test("a viewer has no Google features card", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "viewer" }).install(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Theme", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Google features" })).toHaveCount(0);
});

test("wide screens: pages fill the window, and Home's Arrange menu sits in the hero's corner", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1100 });
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Route" });
  const box = (await hero.boundingBox())!;
  expect(box.width).toBeGreaterThan(1500);
  const menu = (await page.getByRole("button", { name: "Page options" }).boundingBox())!;
  expect(menu.y).toBeGreaterThan(box.y);
  expect(menu.y).toBeLessThan(box.y + 80);
  expect(menu.x + menu.width).toBeLessThan(box.x + box.width);
  const stamp = (await page.locator(".lk-stamp").boundingBox())!;
  expect(stamp.x + stamp.width).toBeLessThanOrEqual(menu.x);
  const add = (await page.getByRole("button", { name: "Quick add" }).first().boundingBox())!;
  expect(add.y + add.height).toBeLessThanOrEqual(box.y);
  for (const path of ["/itinerary", "/places", "/stays", "/flights", "/spend", "/pack", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("#main h1, #main h2").first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
  }
});
