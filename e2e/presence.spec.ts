import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

test.use({ viewport: { width: 1280, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
});

const HERE = /is here|are here/;

test("rail: shows nobody until someone else joins", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/places");
  await expect(page.getByRole("radio", { name: "Board" })).toBeChecked();
  await expect.poll(() => fake.presenceJoined).toBe(true);

  // only me in the room: no row at all
  fake.presenceHere([{ id: fake.userId, name: "Me" }]);
  await expect(page.getByRole("group", { name: HERE })).toHaveCount(0);
});

test("rail: names who is here, one person then two", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/places");
  await expect.poll(() => fake.presenceJoined).toBe(true);

  fake.presenceHere([{ id: "00000000-0000-4000-8000-0000000000b1", name: "Ben" }]);
  const one = page.getByRole("group", { name: "Ben is here" });
  await expect(one).toBeVisible();
  await expect(one.getByText("Ben is here")).toBeVisible();

  fake.presenceHere([
    { id: "00000000-0000-4000-8000-0000000000b1", name: "Ben" },
    { id: "00000000-0000-4000-8000-0000000000b2", name: "Ana" },
  ]);
  // sorted by name
  const two = page.getByRole("group", { name: "Ana and Ben are here" });
  await expect(two).toBeVisible();
  await expect(two.getByText("Ana and Ben are here")).toBeVisible();

  // everyone leaves
  fake.presenceHere([]);
  await expect(page.getByRole("group", { name: HERE })).toHaveCount(0);
});

test("rail: never shows yourself", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/places");
  await expect.poll(() => fake.presenceJoined).toBe(true);

  fake.presenceHere([
    { id: fake.userId, name: "Myself" },
    { id: "00000000-0000-4000-8000-0000000000b1", name: "Ben" },
  ]);
  const row = page.getByRole("group", { name: "Ben is here" });
  await expect(row).toBeVisible();
  await expect(page.getByRole("group", { name: /Myself/ })).toHaveCount(0);
  await expect(page.getByText(/Myself/)).toHaveCount(0);
});

test("rail: people stay listed when my own name loads late and the channel is joined again", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/rest/v1/rpc/trip_people", async (route) => {
    await held;
    await route.fulfill({
      json: [{ user_id: fake.userId, role: "owner", label: "Jam", avatar_url: null }],
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.goto("/places");
  await expect.poll(() => fake.presenceJoins).toBe(1);
  fake.presenceHere([{ id: "00000000-0000-4000-8000-0000000000b1", name: "Ben" }]);
  const ben = page.getByRole("group", { name: "Ben is here" });
  await expect(ben).toBeVisible();

  release();
  await expect.poll(() => fake.presenceJoins).toBe(2);
  await expect(ben).toBeVisible();
});
