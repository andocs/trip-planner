import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// Settings is four tabs (Trip, People, Data, App); the tab lives in the address (?tab=) and Trip is the default.

test("owner: opens on Trip and each tab shows its own cards", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings");
  const heading = (name: string) => page.getByRole("heading", { name, exact: true });
  // Trip: the form, destinations and budget categories. Nothing from the other tabs.
  await expect(heading("Trip")).toBeVisible();
  await expect(heading("Destinations")).toBeVisible();
  await expect(heading("Budget categories")).toBeVisible();
  await expect(heading("Invite link")).toBeHidden();
  await expect(heading("Trip tools")).toBeHidden();
  await expect(heading("Theme")).toBeHidden();

  await page.getByRole("radio", { name: "People" }).click();
  await expect(page).toHaveURL(/tab=people/);
  await expect(heading("Travelers")).toBeVisible();
  await expect(heading("Invite link")).toBeVisible();
  await expect(heading("View-only link")).toBeVisible();
  await expect(heading("Destinations")).toBeHidden();

  await page.getByRole("radio", { name: "Data" }).click();
  await expect(heading("Trip tools")).toBeVisible();
  // "New trip" and "Start a new trip" are on their own Start over card, not in Trip tools.
  const tools = page.locator("section").filter({ has: heading("Trip tools") });
  const startOver = page.locator("section").filter({ has: heading("Start over") });
  await expect(tools.getByRole("button", { name: "Start a new trip" })).toHaveCount(0);
  await expect(tools.getByRole("button", { name: "New trip", exact: true })).toHaveCount(0);
  await expect(startOver.getByRole("button", { name: "New trip", exact: true })).toBeVisible();
  await expect(startOver.getByRole("button", { name: "Start a new trip" })).toBeVisible();

  await page.getByRole("radio", { name: "App" }).click();
  await expect(heading("Theme")).toBeVisible();
  await expect(heading("Account")).toBeVisible();

  // Back to Trip clears the parameter.
  await page.getByRole("radio", { name: "Trip" }).click();
  await expect(page).not.toHaveURL(/tab=/);
});

test("an unsaved edit in the Trip form survives a visit to another tab", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings");
  const name = page.getByLabel("Trip name");
  await name.fill("Vietnam and back");
  await page.getByRole("radio", { name: "People" }).click();
  await page.getByRole("radio", { name: "Trip" }).click();
  await expect(name).toHaveValue("Vietnam and back");
});

test("a deep link opens the right tab", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings?tab=data");
  await expect(page.getByRole("heading", { name: "Trip tools", exact: true })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Data" })).toBeChecked();
});

test("viewer: no tab bar, just Theme and Account", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "viewer" }).install(page);
  await page.goto("/settings");
  await expect(page.getByRole("radio", { name: "People" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Theme", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Account", exact: true })).toBeVisible();
});
