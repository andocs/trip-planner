/** stays: the options that have been built, per part. Add an id here only once its design is finished. */
export const stays: Record<string, readonly string[]> = {
  header: ["banner", "count", "sticky", "split", "fab"],
  summary: ["tiles", "rings", "big", "sentence", "board"],
  coverage: ["days", "segments", "gantt", "gaps"],
  card: ["photo", "pass", "key", "tiles", "receipt"],
  status: ["stamp", "tracker", "dot", "chip"],
  layout: ["twoup", "fourup", "mosaic", "city", "list"],
};
