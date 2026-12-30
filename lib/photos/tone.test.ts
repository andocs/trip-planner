import { describe, expect, it } from "vitest";
import { average, contrast, labelColours, type Rgb } from "./tone";

const read = (css: string) => css.match(/\d+/g)!.map(Number) as Rgb;

describe("label colours on a photo", () => {
  it("puts dark text on a light photo and light text on a dark one", () => {
    expect(labelColours([240, 236, 228]).color).toBe("rgb(22 34 47)");
    expect(labelColours([30, 40, 60]).color).toBe("rgb(255 255 255)");
  });

  it("keeps the photo's own colour when it is already readable", () => {
    expect(labelColours([240, 236, 228]).background).toBe("rgb(240 236 228)");
  });

  it("is readable on every colour (4.5:1)", () => {
    for (let r = 0; r <= 255; r += 51)
      for (let g = 0; g <= 255; g += 51)
        for (let b = 0; b <= 255; b += 51) {
          const c = labelColours([r, g, b]);
          expect(contrast(read(c.background), read(c.color)), `${r},${g},${b}`).toBeGreaterThanOrEqual(4.5);
        }
  });

  it("averages pixels and skips see-through ones", () => {
    expect(average([100, 0, 0, 255, 200, 0, 0, 255, 9, 9, 9, 0])).toEqual([150, 0, 0]);
    expect(average([9, 9, 9, 0])).toBeNull();
  });
});
