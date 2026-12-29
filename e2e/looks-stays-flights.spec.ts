import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
});

test("stays: the default look has the banner, tiles, day strip and photo cards", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  const stay = fake.stayRows()[0];
  stay.hotel = "Lakeside Inn";
  Object.assign(stay, { stay_status: "Booked", check_in: "2026-06-17", check_out: "2026-06-19", total: 11400 });
  await fake.install(page);
  await page.goto("/stays");

  await expect(page.getByRole("heading", { name: "Stays", level: 1 })).toBeAttached();
  await expect(page.locator(".lk-sbanner")).toBeVisible();
  await expect(page.getByRole("region", { name: "Trip nights" })).toContainText("covered");
  await expect(page.getByText("Nights covered")).toBeVisible();
  await expect(page.getByRole("button", { name: "Lakeside Inn: Booked. Change status" })).toBeVisible();
  await page.getByRole("button", { name: "Open Lakeside Inn" }).click();
  await expect(page.getByRole("dialog", { name: "Lakeside Inn" })).toBeVisible();
});

test("flights: the default look has the strip, chips and transfer tickets", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/flights");

  await expect(page.locator(".lk-fstrip")).toContainText("Fares");
  await expect(page.getByRole("article", { name: /^MNL to HAN/ }).getByText("Terminal")).toBeVisible();
  await expect(page.locator(".lk-tickets")).toContainText("Hanoi → Sapa (sleeper bus)");
  await page.getByRole("button", { name: "Hanoi → Sapa (sleeper bus). Edit" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("viewer: the new looks have no add, status menu or transfer editing", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true, role: "viewer" });
  await fake.install(page);
  await page.goto("/stays");
  await expect(page.locator(".lk-sbanner")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Change status/ })).toHaveCount(0);

  await page.goto("/flights");
  await expect(page.locator(".lk-tickets")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /sleeper bus.*Edit$/ })).toHaveCount(0);
});

test("an account that chose today's design gets it", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.set("user_looks", [
    {
      id: "look",
      user_id: "00000000-0000-4000-8000-0000000000aa",
      look: {
        stays: { header: "current", summary: "current", coverage: "current", card: "current", status: "current" },
        flights: { header: "current", transfers: "current" },
      },
    },
  ]);
  await fake.install(page);
  await page.goto("/stays");
  await expect(page.getByRole("article").first()).toBeVisible();
  await expect(page.locator(".lk-sbanner")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Trip nights" })).toHaveCount(0);

  await page.goto("/flights");
  await expect(page.getByRole("article", { name: /^MNL to HAN/ })).toBeVisible();
  await expect(page.locator(".lk-fstrip")).toHaveCount(0);
  await expect(page.locator(".lk-tickets")).toHaveCount(0);
});
