import { describe, expect, it } from "vitest";
import { defaultLayout, layoutFor, moveNextTo, parseArrange, step, type CardSpec } from "./arrange";

const cards: CardSpec[] = [
  { id: "a", zone: 0 },
  { id: "b", zone: 1 },
  { id: "c", zone: 2 },
  { id: "d", zone: 2 },
];
const all = new Set(["a", "b", "c", "d"]);

describe("arrange", () => {
  it("has one zone on a phone and four on a desktop", () => {
    expect(defaultLayout(cards, "phone")).toEqual([["a", "b", "c", "d"]]);
    expect(defaultLayout(cards, "desktop")).toEqual([["a"], ["b"], ["c", "d"], []]);
  });

  it("keeps a saved order, adds new cards and remembers absent ones", () => {
    expect(layoutFor([["c", "gone", "a"]], cards, "phone")).toEqual([["c", "gone", "a", "b", "d"]]);
  });

  it("moves by arrows, stepping over cards that are not on screen", () => {
    expect(step([["a", "b", "c"]], "c", "up", new Set(["a", "c"]))).toEqual([["c", "a", "b"]]);
    expect(step([["a", "b"]], "a", "up", all)).toBeNull();
    const desk = defaultLayout(cards, "desktop");
    expect(step(desk, "b", "right", all)).toEqual([["a"], [], ["c", "d", "b"], []]);
    expect(step(desk, "b", "left", all)).toBeNull();
    expect(step(desk, "a", "down", all)).toEqual([[], ["b"], ["c", "d"], ["a"]]);
    expect(step([[], [], [], ["a"]], "a", "up", all)).toEqual([["a"], [], [], []]);
  });

  it("moves next to another card", () => {
    expect(moveNextTo([["a", "b", "c"]], "a", "c", true)).toEqual([["b", "c", "a"]]);
  });

  it("ignores junk", () => {
    expect(parseArrange({ spend: { phone: [["a"]], desktop: [["a"]] }, x: { phone: "no" }, y: null })).toEqual({ spend: { phone: [["a"]] } });
    for (const junk of [null, 1, "x", [], { a: { phone: [[1]] } }]) expect(parseArrange(junk)).toEqual({});
  });
});
