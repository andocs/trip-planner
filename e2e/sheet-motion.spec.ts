import { expect, test, type Page } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

/** How sheets move (components/ui/sheet-motion.ts). Every other test runs with reduced motion; these run with motion on. */
const DESKTOP = { viewport: { width: 1280, height: 860 }, isMobile: false, hasTouch: false };
const ghosts = (page: Page) => page.locator(".sh[data-ghost]");
const dialog = (page: Page) => page.getByRole("dialog");
/** Everything the browser is animating inside sheets right now. */
const moving = (page: Page, selector: string) =>
  page.evaluate((s) => document.getAnimations().filter((a) => a.playState === "running" && (a.effect as KeyframeEffect).target?.matches(s)).length, selector);

async function open(page: Page, path: string) {
  const fake = createFakeSupabase({ withSeed: true, role: "owner" });
  await fake.install(page);
  await page.goto(path);
  await page.locator("main h1, main h2").first().waitFor();
  await page.waitForTimeout(700); // the page itself has settled
  return fake;
}

for (const [device, use] of [["phone", {}], ["computer", DESKTOP]] as const) {
  test.describe(device, () => {
    test.use({ ...use, contextOptions: { reducedMotion: "no-preference" } });

    test("a sheet slides in, and leaves while the page already works", async ({ page }) => {
      await open(page, "/pack");
      const add = page.getByRole("button", { name: /^Add to / }).first();
      await add.click();
      await expect(dialog(page)).toBeVisible();
      expect(await moving(page, ".sh")).toBe(1);
      expect(await moving(page, ".sh-scrim")).toBe(1);
      expect(await moving(page, ".sh .sh-body *")).toBeGreaterThan(1); // the fields follow
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toHaveCount(0, { timeout: 500 });
      await expect(ghosts(page)).toHaveCount(1);
      await expect(add).toBeFocused();
      await add.click(); // no waiting for the old one to be gone
      await expect(dialog(page)).toBeVisible();
      await expect(ghosts(page)).toHaveCount(0);
      await expect(page.locator(".sh-scrim")).toHaveCount(1);
      await expect(dialog(page)).toBeVisible();
    });

    test("from a view to its edit form the sheet stays in place", async ({ page }) => {
      await open(page, "/itinerary");
      await page.locator("[data-card-open]").first().click();
      await expect(dialog(page)).toBeVisible();
      await expect.poll(() => moving(page, ".sh")).toBe(0);
      await page.waitForLoadState("networkidle"); // the edit form is ready behind the view
      await page.getByRole("button", { name: "Edit details" }).click();
      await expect(page.getByRole("dialog", { name: "Edit activity" })).toBeVisible();
      const slide = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => (a.effect as KeyframeEffect).target?.matches(".sh:not([data-ghost])"))
          .some((a) => /100%/.test(JSON.stringify((a.effect as KeyframeEffect).getKeyframes()))),
      );
      expect(slide).toBe(false);
      expect(await moving(page, ".sh:not([data-ghost]) > .sh-body")).toBe(1);
      await expect(ghosts(page)).toHaveCount(0);
      await expect(page.locator(".sh-scrim")).toHaveCount(1);
    });

    test("a place and its edit form change over in place, both ways", async ({ page }) => {
      await open(page, "/places");
      await page.getByRole("button", { name: /^Open / }).first().click();
      await expect(dialog(page)).toBeVisible();
      await expect.poll(() => moving(page, ".sh")).toBe(0);
      const view = page.locator(".sh").first();
      await page.getByRole("button", { name: "More actions" }).click();
      await page.getByRole("menuitem", { name: "Edit details" }).click();
      await expect(page.getByRole("dialog", { name: /^Edit/ })).toBeVisible();
      await expect(page.locator(".sh[data-under]")).toHaveCount(0);
      await expect(view).toBeHidden(); // covered, not stacked
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog", { name: /^Edit/ })).toHaveCount(0);
      await expect(view).toBeVisible();
      await expect(ghosts(page)).toHaveCount(0);
      await expect(dialog(page)).toHaveCount(1);
    });

    test("a question on top moves the sheet under it back, and lets it return", async ({ page }) => {
      await open(page, "/places");
      await page.getByRole("button", { name: /^Open / }).first().click();
      await page.getByRole("button", { name: /^Confirm this/ }).first().click();
      await expect(page.getByRole("dialog", { name: /^Confirm/ })).toBeVisible();
      await expect(page.locator(".sh[data-under]")).toHaveCount(1);
      await page.getByRole("button", { name: "Cancel" }).click();
      await expect(page.locator(".sh[data-under]")).toHaveCount(0);
      await expect(dialog(page)).toHaveCount(1);
      await expect(ghosts(page)).toHaveCount(0);
    });

    test("a mistake shakes the field; a save shows a tick, then the form is ready again", async ({ page }) => {
      const fake = await open(page, "/pack");
      await page.getByRole("button", { name: /^Add to / }).first().click();
      const before = fake.tables.get("packing_items")!.length;
      // Counts shakes and ticks as they happen: both are short.
      await page.evaluate(() => {
        const w = window as unknown as { shakes: number; ticks: number };
        w.shakes = w.ticks = 0;
        const run = Element.prototype.animate;
        Element.prototype.animate = function (...a) {
          if (/translateX\(-7px\)/.test(JSON.stringify(a[0]))) w.shakes++;
          return run.apply(this, a);
        };
        new MutationObserver((l) => l.forEach((m) => (m.target as Element).hasAttribute("data-saved") && w.ticks++)).observe(document.body, { subtree: true, attributeFilter: ["data-saved"] });
      });
      const count = (k: "shakes" | "ticks") => page.evaluate((key) => (window as unknown as Record<string, number>)[key], k);
      const save = dialog(page).getByRole("button", { name: "Add", exact: true });
      await save.click();
      await expect.poll(() => count("shakes")).toBe(1);
      expect(await count("ticks")).toBe(0);
      const field = dialog(page).getByLabel("Item");
      await field.fill("Umbrella");
      await save.click();
      await expect.poll(() => count("ticks")).toBe(1);
      await expect(save).not.toHaveAttribute("data-saved", /.*/);
      await expect(field).toHaveValue("");
      await expect.poll(() => fake.tables.get("packing_items")!.length).toBe(before + 1);
      // Without "Keep adding" the sheet leaves with the tick on its button.
      await dialog(page).getByLabel("Keep adding").uncheck();
      await field.fill("Hat");
      await save.click();
      await expect(page.locator(".sh[data-ghost] [data-saved]")).toHaveCount(1);
      await expect(ghosts(page)).toHaveCount(0);
    });
  });
}

test("with reduced motion a sheet is simply there, and simply gone", async ({ page }) => {
  await open(page, "/pack");
  await page.getByRole("button", { name: /^Add to / }).first().click();
  await expect(dialog(page)).toBeVisible();
  expect(await moving(page, ".sh, .sh *, .sh-scrim")).toBe(0);
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator(".sh, .sh-scrim")).toHaveCount(0);
});
