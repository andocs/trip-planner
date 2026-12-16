import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// The day number is the source of truth for a stop's date: the activity sheet must agree with the day header in the list,
// even when the stored copy of the date (on_date) disagrees. The demo trip does: its stored date for the first stop is 18 Jun.
test("the activity sheet shows the same date as its day header", async ({ page }) => {
  await createFakeSupabase({ withSeed: true }).install(page);
  await page.goto("/itinerary");
  await expect(page.getByText("Day 0 · Mon 15 Jun").first()).toBeVisible();
  await page.locator("[data-card-open]").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Mon 15 Jun")).toBeVisible();
  await expect(dialog.getByText("Thu 18 Jun")).toHaveCount(0);
});
