/** home: the options that have been built, per part. Add an id here only once its design is finished. */
export const home: Record<string, readonly string[]> = {
  hero: ["postcard", "stage", "band", "pass", "split", "poster", "timeline", "hud"],
  layout: ["twoup", "threeup", "rail", "fourup", "overlap"],
  money: ["receipt", "ring", "board", "stacked", "big"],
  reminders: ["notes", "checklist", "chips", "timeline", "ticker"],
  ready: ["gauge", "rings", "tiles", "dots", "table"],
  stops: ["stamps", "stepper", "cards", "pills", "spine"],
  // Not "settle": its "Mark as settled" button needs a record of settlements that the app does not have.
  owes: ["receipt", "balance", "chip", "pass"],
};
