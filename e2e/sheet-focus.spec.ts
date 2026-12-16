import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

// Keyboard users: focus moves into a sheet, stays there while tabbing, and returns to the button that opened it on close.
for (const [name, size] of [["desktop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]] as const) {
  test(`${name}: focus stays inside an open sheet and returns to the button that opened it`, async ({ page }) => {
    await page.setViewportSize(size);
    await createFakeSupabase({ withSeed: true }).install(page);
    await page.goto("/spend");
    const opener = page.getByRole("button", { name: "Add expense" });
    await expect(opener).toBeVisible();
    await opener.focus();
    await opener.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"));
      expect(inside, `tab press ${i + 1} left the sheet`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
}
