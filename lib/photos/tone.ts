/** Colours for a label that sits on a photo, taken from the photo itself. No browser code in here. */

export type Rgb = [number, number, number];
export type LabelColours = { background: string; color: string };

const LIGHT: Rgb = [255, 255, 255];
const DARK: Rgb = [22, 34, 47]; // the app's ink
/** WCAG AA for small text, with a little to spare for rounding. */
const ENOUGH = 4.6;

const luminance = (c: Rgb) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const mix = (a: Rgb, b: Rgb, k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as Rgb;
const css = (c: Rgb) => `rgb(${c.join(" ")})`;

/**
 * A light photo gets a light label with dark text, a dark photo a dark label with light text. The label keeps the
 * photo's own colour, moved only as far as the text needs to be readable.
 */
export function labelColours(photo: Rgb): LabelColours {
  const light = contrast(photo, DARK) >= contrast(photo, LIGHT);
  const [text, away] = light ? [DARK, LIGHT] : [LIGHT, DARK];
  let background = photo;
  for (let k = 0.1; contrast(background, text) < ENOUGH && k <= 1; k += 0.1) background = mix(photo, away, k);
  return { background: css(background), color: css(text) };
}

/** The average colour of RGBA pixels, or null when they are all see-through. */
export function average(pixels: ArrayLike<number>): Rgb | null {
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    for (const c of [0, 1, 2]) sum[c] += pixels[i + c];
    n++;
  }
  return n ? (sum.map((v) => Math.round(v / n)) as Rgb) : null;
}
