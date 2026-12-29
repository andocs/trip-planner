import { expect, test, type Page } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// Settings > App > Your look: sliding only previews; the button under the slide saves to the account.

const card = (page: Page) => page.locator("section").filter({ has: page.getByRole("heading", { name: "Your look", exact: true }) });

test("sliding only previews, the button saves, and the default comes back", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings?tab=app");
  const look = card(page);
  await expect(look.getByText("You're on the default look.")).toBeVisible();
  await expect(look.getByRole("button", { name: "Selected", exact: true })).toBeDisabled();

  await look.getByRole("button", { name: "Next look" }).click();
  await expect(look.getByText(/^2 of \d+$/)).toBeVisible();
  await expect(look.getByText("You're on the default look.")).toBeVisible();

  await look.getByRole("button", { name: "Use Current", exact: true }).click();
  await expect(look.getByText("1 change from the default look.")).toBeVisible();

  await page.reload();
  await expect(look.getByText("1 change from the default look.")).toBeVisible();
  await expect(look.getByText(/^2 of \d+$/)).toBeVisible();

  await look.getByRole("button", { name: "Back to the default look" }).click();
  await expect(look.getByText("You're on the default look.")).toBeVisible();
});

test("arrow keys slide", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings?tab=app");
  const look = card(page);
  await look.getByRole("group", { name: "Hero options" }).press("ArrowRight");
  await expect(look.getByText(/^2 of \d+$/)).toBeVisible();
});

test("the card is only there while the App tab is open", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Trip", exact: true })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  await page.getByRole("radio", { name: "App" }).click();
  await expect(card(page)).toBeVisible();
});

test("viewer: can choose a look too", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "viewer" }).install(page);
  await page.goto("/settings");
  await expect(card(page)).toBeVisible();
});

test("roundness and pills change the page at once and survive a reload", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/settings?tab=app");
  const look = card(page);
  const radius = (name: string) => look.getByRole("button", { name, exact: true }).evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  await expect(look.getByRole("button", { name: "Sharp", exact: true })).toBeEnabled();
  expect(await radius("Sharp")).toBe("12px");

  await look.getByRole("button", { name: "Sharp", exact: true }).click();
  await expect.poll(() => radius("Sharp")).toBe("0px");

  await page.reload();
  await expect.poll(() => radius("Sharp")).toBe("0px");
});
