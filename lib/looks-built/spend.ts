/** spend: the options that have been built, per part. Add an id here only once its design is finished. */
export const spend: Record<string, readonly string[]> = {
  layout: ["threecol", "stacked", "settlefirst", "tabs"],
  header: ["banner", "count", "sticky", "split", "fab"],
  budget: ["ring", "stack", "big", "board", "dials"],
  filters: ["avatars", "chips", "pills", "sticky"],
  expenses: ["cards", "days", "tape", "line", "ledger"],
  categories: ["share", "rings", "tiles", "table", "compact"],
  balance: ["big", "flow", "bar", "rec", "chip"],
  // "steps" is not built: its Mark settled button needs a record of settled transfers, which the app does not have.
  settle: ["bars", "pass", "cards", "rec"],
};
