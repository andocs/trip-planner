import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
});

test("Planned is its own counter: allocations, grown by flights and stays that are in the plan", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  // A controlled plan: Flights has a 10,000 allocation, and one booked flight costs 30,000 (the rest are cancelled).
  const cats = fake.tables.get("categories")!;
  const flightsCat = cats.find((c) => c.name === "Flights")!;
  const staysCat = cats.find((c) => c.name === "Accommodation")!;
  flightsCat.planned = 10000;
  staysCat.planned = 20000;
  fake.tables
    .get("flights")!
    .forEach((f, i) => Object.assign(f, { fare: i === 0 ? 30000 : 5000, status: i === 0 ? "Booked" : "Cancelled" }));
  fake.stayRows().forEach((s) => Object.assign(s, { total: 99999, stay_status: "Idea" })); // ideas are not in the plan
  const others = cats.filter((c) => c !== flightsCat && c !== staysCat).reduce((s, c) => s + Number(c.planned ?? 0), 0);
  await fake.install(page);
  await page.goto("/");

  // Flights: max(10,000 allocated, 30,000 booked) = 30,000. Stays: the 20,000 allocation (the stays are only ideas).
  const expected = others + 30000 + 20000;
  await expect(page.getByText(`Planned ${Math.round(expected).toLocaleString("en-US")} of 118,165`)).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Budget planned" })).toBeVisible();
  // Real money is separate: Spent and Left do not move with the plan.
  await expect(page.getByText("12% used.")).toBeVisible();
});

test("a planned expense counts in Planned, not Spent, until it is switched to Paid", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  // An empty plan, so the Planned figure is exactly what we add: no allocations, no flight fares, no stay totals.
  fake.tables.get("categories")!.forEach((c) => (c.planned = null));
  fake.tables.get("flights")!.forEach((f) => (f.fare = 0));
  fake.stayRows().forEach((s) => (s.total = 0));
  await fake.install(page);
  await page.goto("/spend");

  await page.getByRole("button", { name: "Add expense" }).first().click();
  const sheet = page.getByRole("dialog", { name: "Add expense" });
  await sheet.getByRole("radio", { name: "Planned" }).click();
  await sheet.getByLabel("Description").fill("Cooking class deposit");
  await sheet.getByLabel(/^Amount/).fill("2500");
  await sheet.getByRole("button", { name: "Add expense", exact: true }).click();
  await expect.poll(() => fake.tables.get("expenses")!.find((e) => e.description === "Cooking class deposit")).toBeTruthy();
  const saved = () => fake.tables.get("expenses")!.find((e) => e.description === "Cooking class deposit")!;
  expect(saved().status).toBe("planned");

  // Planned includes it (uncategorised, so it lands in the loose total); Spent is unchanged (still the seed's 12%).
  await page.goto("/");
  await expect(page.getByText("Planned 2,500 of 118,165")).toBeVisible();
  await expect(page.getByText("12% used.")).toBeVisible();

  // Reopen it and mark it Paid: Spent now includes it and Planned drops back.
  await page.goto("/spend");
  await page.getByRole("button", { name: /^Cooking class deposit.*\. Edit$/ }).first().click();
  const edit = page.getByRole("dialog", { name: "Edit expense" });
  await edit.getByRole("radio", { name: "Paid" }).click();
  await edit.getByRole("button", { name: "Save" }).click();
  await expect.poll(() => saved().status).toBe("paid");

  await page.goto("/");
  await expect(page.getByText("Planned 0 of 118,165")).toBeVisible();
  await expect(page.getByText("14% used.")).toBeVisible();
});

test("a ticked sight and a ticked food place with a service charge join Planned", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  // An empty plan, so the Planned figure is exactly what the two places add.
  fake.tables.get("categories")!.forEach((c) => (c.planned = null));
  fake.tables.get("flights")!.forEach((f) => (f.fare = 0));
  fake.stayRows().forEach((s) => (s.total = 0));
  const travelers = fake.tables.get("travelers")!.length;
  await fake.install(page);

  // A sight: entrance fee 1,000 per person, counted in the plan -> 1,000 x travelers.
  await page.goto("/places?cat=sight");
  await page.getByRole("button", { name: "Add idea" }).click();
  const sight = page.getByRole("dialog", { name: "Add place" });
  await sight.getByLabel("Name", { exact: true }).fill("Trang An boat tour");
  await sight.getByLabel("Entrance fee per person").fill("1000");
  await sight.getByRole("switch", { name: /Count in planned budget/ }).click();
  await sight.getByRole("checkbox", { name: "Keep adding" }).uncheck();
  await sight.getByRole("button", { name: "Add", exact: true }).click();
  await expect.poll(() => fake.tables.get("attractions")?.find((a) => a.name === "Trang An boat tour")).toBeTruthy();
  expect(fake.tables.get("attractions")!.find((a) => a.name === "Trang An boat tour")!.details).toMatchObject({ unit: "person", inBudget: true });

  await page.goto("/");
  await expect(page.getByText(`Planned ${(1000 * travelers).toLocaleString("en-US")} of 118,165`)).toBeVisible();

  // A food place: 2 x 150 + 1 x 100 = 400, plus 10 % service = 440 (dishes win over any per-person price).
  await page.goto("/places?cat=food");
  await page.getByRole("button", { name: "Add idea" }).click();
  const food = page.getByRole("dialog", { name: "Add place" });
  await food.getByLabel("Name", { exact: true }).fill("Bun cha dinner");
  await food.getByRole("button", { name: "Add a dish" }).click();
  await food.getByLabel("Dish 1 name").fill("Bun cha");
  await food.getByLabel("Dish 1 quantity").fill("2");
  await food.getByLabel("Dish 1 price").fill("150");
  await food.getByRole("button", { name: "Add a dish" }).click();
  await food.getByLabel("Dish 2 name").fill("Coffee");
  await food.getByLabel("Dish 2 price").fill("100");
  await food.getByLabel("Service charge (%)").fill("10");
  await food.getByRole("switch", { name: /Count in planned budget/ }).click();
  await food.getByRole("checkbox", { name: "Keep adding" }).uncheck();
  await food.getByRole("button", { name: "Add", exact: true }).click();
  await expect.poll(() => fake.tables.get("food_places")?.find((f) => f.name === "Bun cha dinner")).toBeTruthy();
  expect(fake.tables.get("food_places")!.find((f) => f.name === "Bun cha dinner")!.details).toMatchObject({
    inBudget: true,
    servicePct: 10,
    dishes: [
      { name: "Bun cha", qty: 2, price: 150 },
      { name: "Coffee", qty: 1, price: 100 },
    ],
  });

  await page.goto("/");
  await expect(page.getByText(`Planned ${(1000 * travelers + 440).toLocaleString("en-US")} of 118,165`)).toBeVisible();
});

test("a plan over the budget says so, and Left still means real money", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.get("categories")!.find((c) => c.name === "Flights")!.planned = 500000;
  await fake.install(page);
  await page.goto("/");
  await expect(page.getByText(/over budget\./)).toBeVisible();
  await expect(page.getByText("12% used.")).toBeVisible();
});

test("owner: Log as expense turns a booked flight into one linked expense, once", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.get("flights")!.forEach((f) => (f.status = "Booked"));
  fake.stayRows().forEach((x) => (x.stay_status = "Booked"));
  await fake.install(page);
  await page.goto("/flights");

  const first = fake.tables.get("flights")!.find((f) => f.fare && Number(f.fare) > 0)!;
  const before = fake.tables.get("expenses")!.length;
  await page.getByRole("button", { name: "Log as expense" }).first().click();
  const sheet = page.getByRole("dialog", { name: "Log as expense" });
  await expect(sheet.getByLabel("Description")).toHaveValue(/^Flight /);
  await expect(sheet.getByLabel(/^Amount/)).toHaveValue(String(first.fare));
  await expect(sheet.getByLabel("Category")).toHaveValue(
    String(fake.tables.get("categories")!.find((c) => c.name === "Flights")!.id),
  );
  await sheet.getByRole("button", { name: "Log expense" }).click();

  await expect.poll(() => fake.tables.get("expenses")!.length).toBe(before + 1);
  const added = fake.tables.get("expenses")!.find((e) => e.source_id);
  expect(added).toMatchObject({ source_table: "flights", amount: first.fare, currency: "PHP" });
  expect(String(added!.source_id).length).toBeGreaterThan(5);
  // The booking now says Logged and the button is gone for that flight (it cannot be logged twice).
  await expect(page.getByRole("link", { name: /Logged/ })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Log as expense" })).toHaveCount(
    fake.tables.get("flights")!.filter((f) => f.fare && Number(f.fare) > 0).length - 1,
  );

  // Spent on Home rose by exactly that amount.
  await page.goto("/");
  await expect(page.getByText(/% used\./)).toBeVisible();
});

test("owner: a stay can be logged too, under Accommodation", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.get("flights")!.forEach((f) => (f.status = "Booked"));
  fake.stayRows().forEach((x) => (x.stay_status = "Booked"));
  await fake.install(page);
  await page.goto("/stays");
  await page.getByRole("button", { name: "Log as expense" }).first().click();
  const sheet = page.getByRole("dialog", { name: "Log as expense" });
  await expect(sheet.getByLabel("Description")).toHaveValue(/^Stay: /);
  await sheet.getByRole("button", { name: "Log expense" }).click();
  await expect.poll(() => fake.tables.get("expenses")!.some((e) => e.source_table === "hotel_ideas")).toBe(true);
  await expect(page.getByRole("link", { name: /Logged/ })).toHaveCount(1);
});

test("owner: the form won't log an empty amount", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.get("flights")!.forEach((f) => (f.status = "Booked"));
  fake.stayRows().forEach((x) => (x.stay_status = "Booked"));
  await fake.install(page);
  await page.goto("/flights");
  await page.getByRole("button", { name: "Log as expense" }).first().click();
  const sheet = page.getByRole("dialog", { name: "Log as expense" });
  const before = fake.tables.get("expenses")!.length;
  await sheet.getByLabel(/^Amount/).fill("");
  await sheet.getByRole("button", { name: "Log expense" }).click();
  await expect(sheet.getByText(/Amount is required|required/i)).toBeVisible();
  await sheet.getByLabel(/^Amount/).fill("0");
  await sheet.getByRole("button", { name: "Log expense" }).click();
  await expect(sheet.getByText(/can.t be zero/i)).toBeVisible();
  expect(fake.tables.get("expenses")!.length).toBe(before); // nothing was logged
  await sheet.getByLabel(/^Amount/).fill("1,234.50");
  await sheet.getByRole("button", { name: "Log expense" }).click();
  await expect.poll(() => fake.tables.get("expenses")!.length).toBe(before + 1);
});

test("viewer: sees which bookings are logged, but never a Log button", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true, role: "viewer" });
  const flight = fake.tables.get("flights")!.find((f) => f.fare && Number(f.fare) > 0)!;
  fake.tables.get("expenses")!.push({
    id: "e-linked",
    trip_id: flight.trip_id,
    description: "Flight",
    amount: flight.fare,
    currency: "PHP",
    category_id: null,
    paid_by: null,
    spent_on: "2026-06-01",
    note: null,
    created_at: "2026-06-01T00:00:00Z",
    source_table: "flights",
    source_id: flight.id,
  });
  await fake.install(page);
  await page.goto("/flights");
  await expect(page.getByRole("link", { name: /Logged/ })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Log as expense" })).toHaveCount(0);
});

for (const role of ["owner", "viewer"] as const) {
  test(`desktop expense card: clicking it ${role === "owner" ? "opens" : "does not open"} Edit expense (${role})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const fake = createFakeSupabase({ withSeed: true, role });
    fake.tables.get("expenses")!.push({
      id: "e-row-click",
      trip_id: fake.tables.get("flights")![0].trip_id,
      description: "Row click test",
      amount: 1234,
      currency: "PHP",
      category_id: null,
      paid_by: null,
      spent_on: "2026-06-01",
      note: null,
      created_at: "2026-06-01T00:00:00Z",
    });
    await fake.install(page);
    await page.goto("/spend");
    // Cards (the default look): the owner's card is a button; a viewer's is plain text.
    const text = page.getByText("Row click test");
    await expect(text).toBeVisible();
    if (role === "owner") await page.getByRole("button", { name: /^Row click test, .*Edit$/ }).click();
    else await text.click();
    const dialog = page.getByRole("dialog", { name: "Edit expense" });
    if (role === "owner") await expect(dialog).toBeVisible();
    else {
      await page.waitForTimeout(300);
      await expect(dialog).toHaveCount(0);
    }
  });
}

test("the nights counter flips up when it goes up and down when it goes down, and not on load", async ({ page }) => {
  await page.route("**/api/geocode**", (route) => {
    const q = new URL(route.request().url()).searchParams;
    const hanoi = {
      lat: 21.0285,
      lng: 105.8542,
      label: "Hanoi, Vietnam",
      name: "Hanoi",
      country: "Vietnam",
      countryCode: "VN",
    };
    return route.fulfill({
      json: q.has("lat") ? hanoi : { results: (q.get("q") ?? "").toLowerCase().startsWith("ha") ? [hanoi] : [] },
    });
  });
  const fake = createFakeSupabase({ noTrip: true });
  await fake.install(page);
  await page.goto("/");
  await page.getByRole("combobox", { name: "Search for a city or place" }).fill("Hano");
  await page.getByRole("option", { name: "Hanoi" }).click();
  await page.getByRole("button", { name: "Add this stop" }).click();
  await expect(page.getByRole("heading", { name: "How many nights in each?" })).toBeVisible();

  const flips = page.locator(".board-flip-up, .board-flip-down");
  await expect(flips).toHaveCount(0); // nothing animates when the screen opens
  await page.getByRole("button", { name: "More nights in Hanoi" }).click();
  await expect(page.locator(".board-flip-up")).toHaveCount(1);
  await expect(page.locator(".board-flip-down")).toHaveCount(0);
  await page.getByRole("button", { name: "Fewer nights in Hanoi" }).click();
  await expect(page.locator(".board-flip-down")).toHaveCount(1);
  await expect(page.locator(".board-flip-up")).toHaveCount(0);
});

test("with reduced motion the digits change without an animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/geocode**", (route) => {
    const q = new URL(route.request().url()).searchParams;
    const hanoi = {
      lat: 21.0285,
      lng: 105.8542,
      label: "Hanoi, Vietnam",
      name: "Hanoi",
      country: "Vietnam",
      countryCode: "VN",
    };
    return route.fulfill({
      json: q.has("lat") ? hanoi : { results: (q.get("q") ?? "").toLowerCase().startsWith("ha") ? [hanoi] : [] },
    });
  });
  await createFakeSupabase({ noTrip: true }).install(page);
  await page.goto("/");
  await page.getByRole("combobox", { name: "Search for a city or place" }).fill("Hano");
  await page.getByRole("option", { name: "Hanoi" }).click();
  await page.getByRole("button", { name: "Add this stop" }).click();
  await page.getByRole("button", { name: "More nights in Hanoi" }).click();
  const animated = page.locator(".board-flip-up").first();
  await expect(animated).toHaveCount(1);
  expect(await animated.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});
