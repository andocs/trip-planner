import type { PageLook } from "./looks";

/** Corner-radius scale and pill radius for each roundness pick. "default" is the look as designed. */
const ROUND: Record<string, { rs: number; rp: string }> = {
  sharp: { rs: 0, rp: "4px" },
  crisp: { rs: 0.4, rp: "10px" },
  soft: { rs: 0.75, rp: "16px" },
  extra: { rs: 1.35, rp: "999px" },
};

/** Postcard frame paper colours; "clay" is the one globals.css already sets. */
export const FRAMES: Record<string, string> = {
  clay: "#d7c2ad",
  sand: "#d8cfb8",
  slate: "#b7c4d1",
  teal: "#a9c7c4",
  cream: "#efe9dc",
};

/** `.rounded-full` elements that are not circles (circles are sized with `size-*`). */
const PILL = ":root .rounded-full:not([class*=size-])";

/** The CSS an account's style picks add to the page. Empty when nothing differs from the design. */
export function styleCss({ round, pills, frame }: PageLook<"style">): string {
  const vars: string[] = [];
  const r = ROUND[round];
  if (r) vars.push(`--rs:${r.rs}`);
  const rp = r && pills !== "round" && r.rp !== "999px" ? r.rp : null;
  if (rp) vars.push(`--rp:${rp}`);
  if (frame !== "clay" && FRAMES[frame]) vars.push(`--frame:${FRAMES[frame]}`);
  if (!vars.length) return "";
  return `:root:root{${vars.join(";")}}${rp ? `${PILL}{border-radius:var(--rp)}` : ""}`;
}
