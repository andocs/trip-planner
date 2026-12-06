import { describe, expect, it } from "vitest";
import type { Idea } from "./drafts";
import { cardChips, compact, detailRows, durationLabel, durationMinutes, estimatedTotal, nightsBetween, parseDetails } from "./idea-details";

const idea = (over: Partial<Idea>): Idea => ({
  table: "attractions",
  id: "a",
  key: "attractions:a",
  kind: "sight",
  name: "X",
  city: null,
  price: null,
  priceUnit: null,
  decision: "draft",
  note: null,
  nights: null,
  total: null,
  details: {},
  dealBreaker: false,
  created_at: "2026-06-01T00:00:00Z",
  ...over,
});

describe("parseDetails", () => {
  it("keeps known fields, drops unknown ones and reads damage as empty", () => {
    expect(parseDetails("sight", { effort: "easy", junk: 1 })).toEqual({ effort: "easy" });
    expect(parseDetails("sight", { effort: "ridiculous" })).toEqual({});
    expect(parseDetails("food", "nope")).toEqual({});
    expect(parseDetails("stay", null)).toEqual({});
  });
});

describe("helpers", () => {
  it("compact drops blanks but keeps false and 0", () => {
    expect(compact({ a: "", b: [], c: undefined, d: null, e: false, f: 0, g: "x" })).toEqual({ e: false, f: 0, g: "x" });
  });
  it("nights between trip days", () => {
    expect(nightsBetween(2, 5)).toBe(3);
    expect(nightsBetween(5, 2)).toBeNull();
    expect(nightsBetween(undefined, 2)).toBeNull();
  });
  it("durations", () => {
    expect(durationMinutes({ duration: "half day" })).toBe(240);
    expect(durationMinutes({ duration: "1h", durationMin: 90 })).toBe(90);
    expect(durationMinutes({})).toBeNull();
    expect(durationLabel({ durationMin: 150 })).toBe("2 h 30 min");
    expect(durationLabel({ duration: "2h" })).toBe("2h");
  });
});

describe("estimatedTotal", () => {
  const dishes = [
    { name: "Pho", qty: 2, price: 150 },
    { name: "Coffee", qty: 1, price: 100 },
  ];
  it("food with dishes: quantity times price, plus the service charge", () => {
    expect(estimatedTotal("food", null, { dishes }, 4)).toBe(400);
    expect(estimatedTotal("food", null, { dishes, servicePct: 10 }, 4)).toBe(440);
    expect(estimatedTotal("food", 999, { dishes, unit: "person" }, 4)).toBe(400); // dishes win over the price
  });
  it("a per-person price is multiplied by the travelers (person is the default)", () => {
    expect(estimatedTotal("sight", 1000, { unit: "person" }, 3)).toBe(3000);
    expect(estimatedTotal("sight", 1000, {}, 3)).toBe(3000);
    expect(estimatedTotal("sight", 1000, { unit: "person" }, 0)).toBe(1000);
  });
  it("a total price is used as it is, and only food gets the service charge", () => {
    expect(estimatedTotal("sight", 1000, { unit: "total" }, 3)).toBe(1000);
    expect(estimatedTotal("sight", 1000, { unit: "total", servicePct: 10 }, 3)).toBe(1000);
    expect(estimatedTotal("food", 500, { unit: "total", servicePct: 10 }, 3)).toBe(550);
  });
  it("rounds to two decimals", () => {
    expect(estimatedTotal("food", 33.33, { unit: "total", servicePct: 12.5 }, 1)).toBe(37.5);
    expect(estimatedTotal("food", null, { dishes: [{ name: "A", qty: 3, price: 0.1 }], servicePct: 10 }, 1)).toBe(0.33);
  });
  it("is null when there is no price and no dishes", () => {
    expect(estimatedTotal("food", null, {}, 3)).toBeNull();
    expect(estimatedTotal("sight", null, { unit: "person" }, 3)).toBeNull();
    expect(estimatedTotal("food", null, { dishes: [] }, 3)).toBeNull();
  });
});

describe("cardChips", () => {
  it("shows at most three, with what still needs doing first", () => {
    const chips = cardChips(idea({ details: { ticketsNeeded: true, duration: "2h", sightType: "nature", effort: "strenuous" } }), "PHP");
    expect(chips.map((c) => c.key)).toEqual(["tickets", "duration", "type"]);
    expect(chips[0]).toMatchObject({ label: "Book ahead", tone: "warn" });
  });
  it("shows booked tickets as done", () => {
    expect(cardChips(idea({ details: { ticketsNeeded: true, ticketsBooked: true } }), "PHP")[0]).toMatchObject({ label: "Tickets booked", tone: "ok" });
  });
  it("stays: booking, cancellation, nights and total", () => {
    const chips = cardChips(idea({ kind: "stay", table: "hotel_ideas", nights: 3, total: 11400, details: { booking: "booked", cancellation: "free", stayType: "hotel" } }), "PHP");
    expect(chips.map((c) => c.label)).toEqual(["Booked", "Free cancellation", "3 nights · PHP 11,400.00"]);
  });
  it("food: reservation first, then the meal and the queue", () => {
    const chips = cardChips(idea({ kind: "food", table: "food_places", details: { reservationNeeded: true, mealSlots: ["lunch", "dinner"], queueProne: true } }), "PHP");
    expect(chips.map((c) => c.label)).toEqual(["Reservation needed", "Lunch, Dinner", "Queue-prone"]);
  });
  it("is empty when nothing was filled in", () => {
    expect(cardChips(idea({}), "PHP")).toEqual([]);
  });
});

describe("detailRows", () => {
  it("lists only what was filled in", () => {
    const rows = detailRows(idea({ details: { sightType: "nature", ticketsNeeded: true, bestTimes: ["morning", "sunset"] } }));
    expect(rows).toEqual([
      { label: "Type", value: "Nature" },
      { label: "Tickets", value: "Needed in advance, not booked yet" },
      { label: "Best time", value: "Morning, Sunset" },
    ]);
  });
});
