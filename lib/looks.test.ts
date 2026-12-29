import { describe, expect, it } from "vitest";
import owner from "./looks.owner-picks.json";
import { LOOK_CATALOG } from "./looks-catalog";
import { LOOK_PARTS } from "./looks-parts";
import { CURRENT, parseLook, resolveLook, withPick, type LookPage } from "./looks";

const built = { "home.money": ["receipt", "ring"] };

describe("looks", () => {
  it("uses the owner's picks as the defaults", () => {
    for (const [page, picks] of Object.entries(owner))
      for (const [part, id] of Object.entries(picks)) expect((LOOK_PARTS as Record<string, Record<string, readonly string[]>>)[page][part][0]).toBe(id);
  });

  it("names every option of every part, and offers today's design for each", () => {
    for (const [page, parts] of Object.entries(LOOK_PARTS))
      for (const [part, ids] of Object.entries(parts)) {
        expect(LOOK_CATALOG[page].parts[part].options.map((o) => o[0]).sort()).toEqual([...ids].sort());
        if (page !== "style") expect(ids).toContain(CURRENT);
      }
  });

  it("falls back to today's design while a pick is not built", () => {
    expect(resolveLook({}, "home", {}).money).toBe(CURRENT);
    expect(resolveLook({}, "home", built).money).toBe("receipt");
    expect(resolveLook({ home: { money: "ring" } }, "home", built).money).toBe("ring");
    expect(resolveLook({ home: { money: "board" } }, "home", built).money).toBe("receipt");
  });

  it("keeps only known ids that differ from the default", () => {
    expect(parseLook({ home: { money: "ring", hero: "postcard", nope: "x", ready: "nope" }, evil: { a: "b" } })).toEqual({ home: { money: "ring" } });
    for (const junk of [null, 1, "x", [], { home: null }, { home: ["ring"] }, { __proto__: { money: "ring" } }]) expect(parseLook(junk)).toEqual({});
  });

  it("changes one part and forgets it when it goes back to the default", () => {
    const one = withPick({}, "home" as LookPage as "home", "money", "ring");
    expect(one).toEqual({ home: { money: "ring" } });
    expect(withPick(one, "home", "money", "receipt")).toEqual({});
  });
});
