import { describe, expect, it } from "vitest";
import { routeSummary } from "./summary";
import { transferKind } from "./transfer-kind";

describe("routeSummary", () => {
  it("chains connecting legs without repeating airports and takes the first and last dates", () => {
    expect(
      routeSummary([
        { from: "MNL", to: "HAN", date: "2026-06-16" },
        { from: "HAN", to: "MNL", date: "2026-06-26" },
      ]),
    ).toEqual({ chain: ["MNL", "HAN", "MNL"], first: "2026-06-16", last: "2026-06-26" });
  });

  it("keeps both airports of a gap and copes with missing codes and dates", () => {
    expect(
      routeSummary([
        { from: "MNL", to: "HAN", date: "" },
        { from: "SGN", to: "", date: "" },
      ]),
    ).toEqual({ chain: ["MNL", "HAN", "SGN", "???"], first: "", last: "" });
  });
});

describe("transferKind", () => {
  it("reads the mode from the route or provider", () => {
    expect(transferKind("Hanoi → Sapa (sleeper bus)", null)).toBe("bus");
    expect(transferKind("Airport → Hotel", "Grab")).toBe("car");
    expect(transferKind("Old Quarter walk", "Carlos")).toBe("other");
  });
});
