import { describe, expect, it } from "vitest";
import { tripDays } from "./coverage";

describe("tripDays", () => {
  it("marks each night covered or open, and the last day as the end", () => {
    const days = tripDays("2026-06-16", "2026-06-20", [{ check_in: "2026-06-17", check_out: "2026-06-19" }]);
    expect(days.map((d) => d.kind)).toEqual(["gap", "covered", "covered", "gap", "end"]);
    expect(days[0].date).toBe("2026-06-16");
  });

  it("ignores stays without both dates", () => {
    const days = tripDays("2026-06-16", "2026-06-17", [{ check_in: "2026-06-16", check_out: null }]);
    expect(days.map((d) => d.kind)).toEqual(["gap", "end"]);
  });

  it("is empty without trip dates", () => {
    expect(tripDays(null, null, [])).toEqual([]);
  });
});
