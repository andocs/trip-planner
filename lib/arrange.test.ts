import { describe, expect, it } from "vitest";
import { neighbour, orderFor, parseArrange, seat, swap } from "./arrange";

const cards = ["a", "b", "c", "d"];

describe("arrange", () => {
  it("keeps the page's own order until something is saved", () => {
    expect(orderFor(undefined, cards)).toEqual(cards);
    expect([...seat(cards, cards)]).toEqual([["a", "a"], ["b", "b"], ["c", "c"], ["d", "d"]]);
  });

  it("keeps a saved order, adds new cards after the one they follow, and remembers absent ones", () => {
    const order = orderFor([["c", "gone", "a"]], cards);
    expect(order).toEqual(["c", "d", "gone", "a", "b"]);
    // The absent card leaves no empty slot.
    expect([...seat(order, cards).values()]).toEqual(["c", "d", "a", "b"]);
  });

  it("reads an older desktop save (four zones) row by row", () => {
    expect(orderFor([["a"], ["b"], ["d", "c"], []], cards)).toEqual(["a", "b", "d", "c"]);
  });

  it("trades two cards and moves nothing else", () => {
    expect(swap(cards, "a", "d")).toEqual(["d", "b", "c", "a"]);
    expect(swap(cards, "a", "nope")).toEqual(cards);
  });

  it("finds the card beside another one on screen", () => {
    // a across the top; b and c side by side; d under c.
    const boxes = new Map([
      ["a", { left: 0, top: 0, right: 200, bottom: 50 }],
      ["b", { left: 0, top: 60, right: 95, bottom: 200 }],
      ["c", { left: 105, top: 60, right: 200, bottom: 120 }],
      ["d", { left: 105, top: 130, right: 200, bottom: 200 }],
    ]);
    expect(neighbour(boxes, "b", "right")).toBe("d");
    expect(neighbour(boxes, "c", "left")).toBe("b");
    expect(neighbour(boxes, "d", "up")).toBe("c");
    expect(neighbour(boxes, "b", "up")).toBe("a");
    expect(neighbour(boxes, "a", "up")).toBeNull();
    expect(neighbour(boxes, "a", "right")).toBeNull();
    expect(neighbour(boxes, "b", "down")).toBeNull();
  });

  it("ignores junk", () => {
    expect(parseArrange({ spend: { phone: [["a"]], desktop: [["a"], ["b"]] }, x: { phone: "no" }, y: null })).toEqual({ spend: { phone: [["a"]] } });
    expect(parseArrange({ spend: { desktop: [["a", "b"]] } })).toEqual({ spend: { desktop: [["a", "b"]] } });
    for (const junk of [null, 1, "x", [], { a: { phone: [[1]] } }]) expect(parseArrange(junk)).toEqual({});
  });
});
