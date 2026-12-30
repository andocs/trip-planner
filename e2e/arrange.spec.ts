import { expect, test, type Page } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// "Arrange cards": in the header menu, saved to the account, one order for phones and one for desktops.

const open = async (page: Page) => {
  await page.getByRole("button", { name: "Page options" }).click();
  await page.getByRole("menuitem", { name: "Arrange cards" }).click();
  return page.getByRole("toolbar", { name: "Arrange cards" });
};
const names = (page: Page) => page.locator("[data-arrange-id]:visible").evaluateAll((els) => els.map((e) => e.getAttribute("data-arrange-id")));
const saveDone = (page: Page) =>
  page.waitForResponse((r) => r.url().includes("user_looks") && r.request().method() === "POST");

test("move a card, keep it after a reload, then reset", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/flights");
  const bar = await open(page);
  expect(await names(page)).toEqual(["flights", "transfers"]);
  await page.getByRole("button", { name: "Move Transfers up" }).click();
  const saved = saveDone(page);
  await bar.getByRole("button", { name: "Done" }).click();
  await saved;

  await page.reload();
  await open(page);
  expect(await names(page)).toEqual(["transfers", "flights"]);
  await bar.getByRole("button", { name: "Reset" }).click();
  expect(await names(page)).toEqual(["flights", "transfers"]);
  await bar.getByRole("button", { name: "Done" }).click();
  await expect(bar).toHaveCount(0);
});

test("cancel changes nothing, and a desktop keeps its own order", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/flights");
  const bar = await open(page);
  await page.getByRole("button", { name: "Move Transfers up" }).click();
  await bar.getByRole("button", { name: "Cancel" }).click();
  await open(page);
  expect(await names(page)).toEqual(["flights", "transfers"]);
  await page.getByRole("button", { name: "Move Transfers up" }).click();
  const saved = saveDone(page);
  await bar.getByRole("button", { name: "Done" }).click();
  await saved;

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.reload();
  await open(page);
  expect(await names(page)).toEqual(["flights", "transfers"]);
});

test("dragging by the handle reorders", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/stays");
  await open(page);
  const from = (await page.getByRole("button", { name: "Drag Summary" }).boundingBox())!;
  const to = (await page.locator('[data-arrange-id="nights"]').boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 40, to.y + to.height - 8, { steps: 10 });
  await page.mouse.up();
  expect((await names(page)).slice(0, 2)).toEqual(["nights", "summary"]);
});

for (const [path, cards] of [["/", 4], ["/spend", 2], ["/stays", 2], ["/flights", 2], ["/pack", 2], ["/settings", 2], ["/settings?tab=people", 2], ["/settings?tab=app", 2]] as const) {
  for (const [device, size] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]] as const) {
    test(`${path} on a ${device}: menu, arrange, cancel; nothing overflows`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.setViewportSize(size);
      await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
      await page.goto(path);
      const bar = await open(page);
      expect((await names(page)).length).toBeGreaterThanOrEqual(path === "/" && device === "phone" ? 2 : cards);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      await bar.getByRole("button", { name: "Cancel" }).click();
      await expect(page.getByRole("button", { name: "Page options" })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
}

test("viewer: can arrange their own cards", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "viewer" }).install(page);
  await page.goto("/flights");
  await open(page);
  await expect(page.locator("[data-arrange-id]")).toHaveCount(2);
});

test("the menu is still there when the saved order can't be loaded, and says so", async ({ page }) => {
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.route(/\/rest\/v1\/user_looks/, (route) =>
    route.fulfill({ status: 404, json: { code: "PGRST205", message: "Could not find the table", details: null, hint: null } }),
  );
  await page.goto("/spend");
  await page.getByRole("button", { name: "Page options" }).click();
  await page.getByRole("menuitem", { name: "Arrange cards" }).click();
  await expect(page.getByText("Couldn't load your card order")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Page options" })).toBeVisible();
});

/** Every card's heading (or, without one, the card) and where it is on the page. */
const boxes = (page: Page) =>
  page.evaluate(() => {
    const out: Record<string, string> = {};
    for (const el of document.querySelectorAll<HTMLElement>("main section, main article, main h2, main dl")) {
      const r = el.getBoundingClientRect();
      if (r.height === 0 || el.closest("[data-arrange-bar]")) continue;
      const key = `${el.tagName} ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}`;
      out[key] ??= [r.x, r.y + scrollY, r.width, r.height].map(Math.round).join(",");
    }
    return out;
  });

for (const [device, size] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]] as const) {
  for (const path of ["/", "/?tab=money", "/spend", "/stays", "/flights", "/pack", "/settings", "/settings?tab=people", "/settings?tab=app"]) {
    test(`${path} on a ${device}: arranging doesn't move or resize a single card`, async ({ page }) => {
      await page.setViewportSize(size);
      await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
      await page.goto(path);
      await expect(page.getByRole("button", { name: "Page options" })).toBeVisible();
      await page.waitForTimeout(1200);
      const before = await boxes(page);
      expect(Object.keys(before).length).toBeGreaterThan(1);
      await open(page);
      expect(await boxes(page)).toEqual(before);
    });
  }
}

test("Home on a desktop: a moved card trades places with one card and the rest stay put", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await createFakeSupabase({ withSeed: true, role: "owner" }).install(page);
  await page.goto("/");
  const bar = await open(page);
  // Where each card sits: left edge and width. Heights follow the cards.
  const seats = () =>
    page.locator("[data-arrange-id]:visible").evaluateAll((els) =>
      Object.fromEntries(els.map((e) => [e.getAttribute("data-arrange-id"), `${Math.round(e.getBoundingClientRect().x)}/${Math.round(e.getBoundingClientRect().width)}`])),
    );
  const order = () =>
    page.locator("[data-arrange-id]:visible").evaluateAll((els) =>
      els
        .map((e) => ({ id: e.getAttribute("data-arrange-id"), r: e.getBoundingClientRect() }))
        .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)
        .map((e) => e.id),
    );
  const was = await seats();
  const wasOrder = await order();
  await page.getByRole("button", { name: "Move Planned vs spent right" }).click();
  const now = await seats();
  expect(now.planned).toBe(was.donut);
  expect(now.donut).toBe(was.planned);
  const swapped = wasOrder.map((id) => (id === "planned" ? "donut" : id === "donut" ? "planned" : id));
  expect(await order()).toEqual(swapped);
  for (const id of Object.keys(was)) if (id !== "planned" && id !== "donut") expect(now[id], id).toBe(was[id]);

  // The same page after Done, and after a reload.
  const drawn = await boxes(page);
  const saved = saveDone(page);
  await bar.getByRole("button", { name: "Done" }).click();
  await saved;
  expect(await boxes(page)).toEqual(drawn);
  await page.reload();
  await expect(page.getByRole("button", { name: "Page options" })).toBeVisible();
  await expect.poll(() => boxes(page)).toEqual(drawn);
});
