/** places: the options that have been built, per part. Add an id here only once its design is finished. */
export const places: Record<string, readonly string[]> = {
  header: ["banner", "text", "pill", "centered", "sticky"],
  filters: ["chips", "toolbar", "side", "dropdown", "sticky"],
  layout: ["twoup", "fourup", "mosaic", "grouped", "list"],
  card: ["polaroid", "postcard", "stamp", "poster", "tag"],
  actions: ["soft", "icons", "menu", "hover", "thumb", "split"],
};
