import { describe, expect, it } from "vitest";
import { airlineTone } from "./airline-tone";
import { networkOf, routeEnds, sumCosts } from "./transfer-data";

describe("sumCosts", () => {
  it("adds plain amounts in one currency and skips blanks", () => {
    expect(sumCosts(["350,000 VND", "150,000 VND", null, ""])).toBe("500,000 VND");
    expect(sumCosts(["₱1,200 total", "₱300.50"])).toBe("₱1,500.5");
  });

  it("gives no total for mixed currencies, unclear text or no prices", () => {
    expect(sumCosts(["350,000 VND", "₱300"])).toBeNull();
    expect(sumCosts(["₱300", "₱150 per person"])).toBeNull();
    expect(sumCosts(["about 200"])).toBeNull();
    expect(sumCosts([null])).toBeNull();
  });
});

describe("routeEnds and networkOf", () => {
  it("reads two ends and leaves other routes alone", () => {
    expect(routeEnds("Hanoi → Sapa (sleeper bus)")).toEqual(["Hanoi", "Sapa"]);
    expect(routeEnds("Airport to Old Quarter")).toEqual(["Airport", "Old Quarter"]);
    expect(routeEnds("Airport pickup")).toBeNull();
  });

  it("shares a leg between options and keeps unreadable routes", () => {
    const n = networkOf([{ route: "Hanoi to Sapa" }, { route: "hanoi → sapa" }, { route: "Sapa → Hanoi" }, { route: "Pickup" }]);
    expect(n.cities).toEqual(["Hanoi", "Sapa"]);
    expect(n.legs.map((l) => [l.from, l.to, l.items.length])).toEqual([
      ["Hanoi", "Sapa", 2],
      ["Sapa", "Hanoi", 1],
    ]);
    expect(n.loose).toEqual([{ route: "Pickup" }]);
  });
});

describe("airlineTone", () => {
  it("is the same for one airline and stays in range", () => {
    expect(airlineTone("Cebu Pacific", "5J 744")).toBe(airlineTone(" cebu pacific ", null));
    expect(airlineTone(null, null)).toBe(0);
    expect(airlineTone("Vietnam Airlines", null)).toBeLessThan(5);
  });
});
