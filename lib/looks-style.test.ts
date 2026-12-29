import { describe, expect, it } from "vitest";
import { resolveLook } from "./looks";
import { styleCss } from "./looks-style";

const css = (style: Record<string, string>) => styleCss(resolveLook({ style }, "style"));

describe("styleCss", () => {
  it("adds nothing for the designed look", () => expect(css({})).toBe(""));
  it("scales corners and pills together", () => {
    expect(css({ round: "sharp" })).toContain("--rs:0;--rp:4px");
    expect(css({ round: "sharp" })).toContain("border-radius:var(--rp)");
  });
  it("can keep pills round", () => expect(css({ round: "sharp", pills: "round" })).toBe(":root:root{--rs:0}"));
  it("changes the postcard frame alone", () => expect(css({ frame: "teal" })).toBe(":root:root{--frame:#a9c7c4}"));
});
