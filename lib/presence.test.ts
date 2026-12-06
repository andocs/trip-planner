import { describe, expect, it } from "vitest";
import { hereLabel, MAX_AVATARS, othersHere, splitVisible, type Here } from "./presence";

const person = (name: string, id = name.toLowerCase()): Here => ({ id, name });

describe("othersHere", () => {
  it("leaves yourself out", () => {
    expect(othersHere({ me: [{ name: "Me" }], u2: [{ name: "Ben" }] }, "me")).toEqual([{ id: "u2", name: "Ben" }]);
  });

  it("counts two devices of one person once", () => {
    expect(othersHere({ u2: [{ name: "Ben" }, { name: "Ben" }] }, "me")).toEqual([{ id: "u2", name: "Ben" }]);
  });

  it("cleans names: whitespace collapsed, 40 characters at most", () => {
    const [a, b] = othersHere({ u1: [{ name: "  Ben \n  Tan  " }], u2: [{ name: "x".repeat(60) }] }, "me");
    expect(a.name).toBe("Ben Tan");
    expect(b.name).toBe("x".repeat(40));
  });

  it("falls back to Guest for an empty or non-string name", () => {
    const state = { u1: [{ name: "   " }], u2: [{ name: 42 }], u3: [{}], u4: [{ name: null }] };
    expect(othersHere(state, "me").map((p) => p.name)).toEqual(["Guest", "Guest", "Guest", "Guest"]);
  });

  it("sorts by name", () => {
    const state = { u1: [{ name: "Cara" }], u2: [{ name: "Ana" }], u3: [{ name: "Ben" }] };
    expect(othersHere(state, "me").map((p) => p.name)).toEqual(["Ana", "Ben", "Cara"]);
  });

  it("copes with an empty or garbage state", () => {
    expect(othersHere({}, "me")).toEqual([]);
    expect(othersHere(undefined as never, "me")).toEqual([]);
    expect(othersHere(null as never, "me")).toEqual([]);
    expect(othersHere({ u1: [], u2: "oops", u3: null } as never, "me")).toEqual([]);
  });
});

describe("splitVisible", () => {
  it("shows everyone up to the limit", () => {
    const four = ["a", "b", "c", "d"].map((n) => person(n));
    expect(MAX_AVATARS).toBe(4);
    expect(splitVisible(four)).toEqual({ shown: four, extra: 0 });
    expect(splitVisible([])).toEqual({ shown: [], extra: 0 });
  });

  it("puts the rest into extra", () => {
    const six = ["a", "b", "c", "d", "e", "f"].map((n) => person(n));
    const { shown, extra } = splitVisible(six);
    expect(shown).toEqual(six.slice(0, 4));
    expect(extra).toBe(2);
  });

  it("takes another limit", () => {
    expect(splitVisible([1, 2, 3], 2)).toEqual({ shown: [1, 2], extra: 1 });
  });
});

describe("hereLabel", () => {
  const names = ["Ben", "Ana", "Cara", "Dan", "Eli", "Fay"];
  const label = (n: number) => hereLabel(names.slice(0, n).map((x) => person(x)));

  it("says nothing when nobody is here", () => {
    expect(label(0)).toBe("");
  });
  it("one person", () => expect(label(1)).toBe("Ben is here"));
  it("two people", () => expect(label(2)).toBe("Ben and Ana are here"));
  it("three people", () => expect(label(3)).toBe("Ben, Ana and Cara are here"));
  it("four or more: two names and a count", () => {
    expect(label(4)).toBe("Ben, Ana and 2 more are here");
    expect(label(5)).toBe("Ben, Ana and 3 more are here");
    expect(label(6)).toBe("Ben, Ana and 4 more are here");
  });
});
