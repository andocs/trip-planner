import { expect, test } from "@playwright/test";
import { createFakeSupabase } from "./fake-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T09:00:00"));
});

test("a flight is a boarding pass, and the next-day landing shows +1", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/flights");
  const pass = page.getByRole("article", { name: /^MNL to HAN/ });
  await expect(pass).toBeVisible();
  await expect(pass).toContainText("10:20 PM");
  await expect(pass).toContainText("+1");
  await expect(pass.getByText("Terminal")).toBeVisible();
  await expect(pass.getByText("Gate")).toBeVisible();
  await expect(pass.getByText("Seat")).toBeVisible();
});

test("details and the booking reference save; the reference goes to its own table", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/flights");
  await page.getByRole("button", { name: /^MNL to HAN.*Edit$/ }).click();
  const sheet = page.getByRole("dialog", { name: "Edit flight" });
  await sheet.getByLabel("Terminal").fill("3");
  await sheet.getByLabel("Gate").fill("B7");
  await sheet.getByLabel("Seat").fill("14A");
  await sheet.getByLabel("Flight time (optional)").fill("3h 40m");
  await sheet.getByLabel("Booking reference").fill("QX7K2P");
  await sheet.getByRole("button", { name: "Save" }).click();

  await expect.poll(() => fake.tables.get("flights")?.find((f) => f.from_code === "MNL")?.gate).toBe("B7");
  const flight = fake.tables.get("flights")!.find((f) => f.from_code === "MNL")!;
  expect(flight.duration_min).toBe(220);
  expect(flight).not.toHaveProperty("booking_ref"); // the flights table has no such column any more
  await expect
    .poll(() => fake.tables.get("flight_refs")?.find((r) => r.flight_id === flight.id)?.booking_ref)
    .toBe("QX7K2P");
  await expect(page.getByRole("article", { name: /^MNL to HAN/ })).toContainText("QX7K2P");
  await expect(page.getByRole("article", { name: /^MNL to HAN/ })).toContainText("3h 40m");
});

test("a flight time that can't be read is refused", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  await fake.install(page);
  await page.goto("/flights");
  await page.getByRole("button", { name: /^MNL to HAN.*Edit$/ }).click();
  const sheet = page.getByRole("dialog", { name: "Edit flight" });
  await sheet.getByLabel("Flight time (optional)").fill("soon");
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet.getByText("Use a format like 3h 40m")).toBeVisible();
});

test("a viewer sees the reference hidden, and the real one never reaches the page", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true, role: "viewer" });
  const flight = fake.tables.get("flights")!.find((f) => f.from_code === "MNL")!;
  fake.tables.set("flight_refs", [
    { id: "fr1", flight_id: flight.id, booking_ref: "SECRET9", created_at: "2026-06-01T00:00:00Z" },
  ]);
  fake.tables.set(
    "flights",
    fake.tables.get("flights")!.map((f) => (f.id === flight.id ? { ...f, has_ref: true } : f)),
  );
  await fake.install(page);
  await page.goto("/flights");
  const pass = page.getByRole("article", { name: /^MNL to HAN/ });
  await expect(pass.getByLabel("Hidden for viewers")).toBeVisible();
  await expect(pass.getByText("Only the owner can see this.")).toBeVisible();
  expect(await page.content()).not.toContain("SECRET9");
  await expect(page.getByRole("button", { name: /^MNL to HAN.*Edit$/ })).toHaveCount(0);
});

test("deleting a flight removes its reference", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  const flight = fake.tables.get("flights")!.find((f) => f.from_code === "MNL")!;
  fake.tables.set("flight_refs", [
    { id: "fr1", flight_id: flight.id, booking_ref: "GONE11", created_at: "2026-06-01T00:00:00Z" },
  ]);
  await fake.install(page);
  await page.goto("/flights");
  await page.getByRole("button", { name: /^MNL to HAN.*Edit$/ }).click();
  await page.getByRole("dialog", { name: "Edit flight" }).getByRole("button", { name: "Delete", exact: true }).click();
  await expect.poll(() => fake.tables.get("flights")?.some((f) => f.id === flight.id)).toBe(false);
  expect(fake.tables.get("flight_refs")!.length).toBe(0);
});

test("a booked flight can be logged as an expense once", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  const flight = fake.tables.get("flights")!.find((f) => f.from_code === "MNL")!;
  fake.tables.set(
    "flights",
    fake.tables.get("flights")!.map((f) => (f.id === flight.id ? { ...f, status: "Booked", fare: 5000 } : f)),
  );
  await fake.install(page);
  await page.goto("/flights");
  await page
    .getByRole("article", { name: /^MNL to HAN/ })
    .getByRole("button", { name: /Log as expense/ })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^(Log|Add|Save)/ })
    .last()
    .click();
  await expect
    .poll(
      () =>
        fake.tables.get("expenses")?.filter((e) => e.source_table === "flights" && e.source_id === flight.id).length,
    )
    .toBe(1);
});

test("two options for one leg: labels, only the pick counts in Fares, and picking swaps them", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  const base = fake.tables.get("flights")![0];
  const row = (id: string, airline: string, no: string, from: string, to: string, dep: string, arr: string, status: string, fare: number) => ({
    ...base,
    id,
    airline,
    flight_no: no,
    from_code: from,
    to_code: to,
    departs_at: dep,
    arrives_at: arr,
    dep_tz: null,
    arr_tz: null,
    status,
    fare,
    has_ref: false,
    created_at: `2026-06-01T00:00:0${id.length}Z`,
  });
  fake.tables.set("flights", [
    row("opt-a", "Cebu Pacific", "5J111", "MNL", "SIN", "2026-06-18T06:15", "2026-06-18T09:50", "Planned", 8000),
    row("opt-b", "Singapore Airlines", "SQ222", "MNL", "SIN", "2026-06-18T13:40", "2026-06-18T17:20", "Maybe", 12000),
    row("opt-c", "Cebu Pacific", "5J333", "SIN", "MNL", "2026-06-25T10:00", "2026-06-25T13:40", "Planned", 0),
  ]);
  await fake.install(page);
  await page.goto("/flights");

  await expect(page.getByText("Outbound", { exact: true })).toBeVisible();
  await expect(page.getByText("Return", { exact: true })).toBeVisible();
  await expect(page.getByText("2 options")).toHaveCount(1);
  // Fares counts the plan only: the Maybe option's 12,000 is left out.
  await expect(page.getByText(/^Fares PHP 8,000(\.00)?$/)).toBeVisible();

  // The pass is named "<from> to <to>, <airline> <number>, <status>".
  const a = page.getByRole("article", { name: /^MNL to SIN, Cebu Pacific 5J111/ });
  const b = page.getByRole("article", { name: /^MNL to SIN, Singapore Airlines SQ222/ });
  await expect(a.getByText("Taking this one")).toBeVisible();
  await expect(b.getByText("Taking this one")).toHaveCount(0);

  await page.getByRole("button", { name: "Make MNL to SIN SQ222 the pick" }).click();
  await expect(b.getByText("Taking this one")).toBeVisible();
  await expect(a.getByText("Taking this one")).toHaveCount(0);
  await expect.poll(() => fake.tables.get("flights")!.find((f) => f.id === "opt-b")!.status).toBe("Planned");
  await expect.poll(() => fake.tables.get("flights")!.find((f) => f.id === "opt-a")!.status).toBe("Maybe");
  await expect(page.getByText(/^Fares PHP 12,000(\.00)?$/)).toBeVisible();
});

test("with no flights there is an empty state", async ({ page }) => {
  const fake = createFakeSupabase({ withSeed: true });
  fake.tables.set("flights", []);
  await fake.install(page);
  await page.goto("/flights");
  await expect(page.getByRole("heading", { name: "No flights yet" })).toBeVisible();
});
