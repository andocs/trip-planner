import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// Saved map positions last 30 days (Google's rule). The Itinerary asks again for the old ones, or its map empties itself.

function itineraryWithOldPositions(role: "owner" | "viewer") {
  const fake = createFakeSupabase({ withSeed: true, role });
  const ideas = fake.tables.get("attractions")!.slice(0, 2);
  const base = fake.tables.get("itinerary_items")![0];
  const day = 86_400_000;
  fake.tables.set(
    "itinerary_items",
    ideas.map((a, i) => ({ ...base, id: `s${i}`, activity: String(a.name), day: 1, position: 1000 * (i + 1), kind: "stop", tentative: false, details: {}, source_table: "attractions", source_id: a.id })),
  );
  fake.tables.set(
    "place_refs",
    ideas.map((a, i) => ({
      id: `pr${i}`,
      trip_id: base.trip_id,
      item_table: "attractions",
      item_id: a.id,
      place_id: `ChIJ-place-000${i}`,
      // The first was deleted by the clean-up, the second is only out of date.
      lat: i ? 21 : null,
      lng: i ? 105 : null,
      coords_at: i ? new Date(Date.now() - 40 * day).toISOString() : null,
      created_at: new Date(Date.now() - 40 * day).toISOString(),
    })),
  );
  return fake;
}

test("owner: old positions are asked for once and saved for another 30 days", async ({ page }) => {
  const fake = itineraryWithOldPositions("owner");
  await fake.install(page);
  const asked: string[] = [];
  await page.route("**/api/places/position", (route) => {
    asked.push(route.request().postDataJSON().placeId);
    return route.fulfill({ json: { lat: 21.03, lng: 105.85 } });
  });
  await page.goto("/itinerary");
  await expect.poll(() => fake.tables.get("place_refs")!.every((r) => r.lat === 21.03 && Date.now() - Date.parse(String(r.coords_at)) < 60_000)).toBe(true);
  await expect(page.getByText(/no map position yet/)).toHaveCount(0);
  expect(asked.sort()).toEqual(["ChIJ-place-0000", "ChIJ-place-0001"]);
});

test("owner: a reached monthly cap stops after one try", async ({ page }) => {
  const fake = itineraryWithOldPositions("owner");
  await fake.install(page);
  let calls = 0;
  await page.route("**/api/places/position", (route) => {
    calls++;
    return route.fulfill({ status: 429, json: { error: "cap" } });
  });
  await page.goto("/itinerary");
  await expect(page.getByText("2 stops have no map position yet.")).toBeVisible();
  await expect.poll(() => calls).toBe(1);
  await page.waitForTimeout(500);
  expect(calls).toBe(1);
});

test("viewer: never asks", async ({ page }) => {
  const fake = itineraryWithOldPositions("viewer");
  await fake.install(page);
  let calls = 0;
  await page.route("**/api/places/position", (route) => {
    calls++;
    return route.fulfill({ json: { lat: 1, lng: 1 } });
  });
  await page.goto("/itinerary");
  await expect(page.getByText("2 stops have no map position yet.")).toBeVisible();
  await page.waitForTimeout(500);
  expect(calls).toBe(0);
});
