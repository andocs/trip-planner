/** pack: the options that have been built, per part. Add an id here only once its design is finished. */
export const pack: Record<string, readonly string[]> = {
  header: ["icons", "line", "cards", "pill", "sticky"],
  progress: ["big", "ring", "seg", "chips", "board"],
  layout: ["onecol", "threeup", "accordion", "owner"],
  filters: ["avatars", "chips", "pills", "sticky"],
  lists: ["dense", "cards", "paper", "chips", "rings"],
  gifts: ["cards", "tags", "table", "receipt", "chips"],
  composer: ["pill", "card", "bar", "inline"],
  rlist: ["notes", "cards", "tick"],
};
