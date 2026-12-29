/*
 * "Arrange cards": the order an account gave a page's cards, separately for phone and desktop.
 * A layout is a list of zones, each a list of card ids. Phones have one zone. Desktop has four: full width above the
 * columns, left column, right column, full width below.
 */

export type Device = "phone" | "desktop";
export type Zone = 0 | 1 | 2 | 3;
export type Layout = string[][];
export type SavedArrange = { [board: string]: { phone?: Layout; desktop?: Layout } };
/** A card of a page, and the desktop zone it sits in until moved. */
export type CardSpec = { id: string; zone: Zone };
export type Direction = "up" | "down" | "left" | "right";

const ZONES: Record<Device, number> = { phone: 1, desktop: 4 };
const NAME = /^[\w:.& '-]{1,60}$/;
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Reads a stored or untrusted value, keeping only well-formed boards and ids. */
export function parseArrange(value: unknown): SavedArrange {
  const out: SavedArrange = {};
  if (!isObject(value)) return out;
  for (const [board, devices] of Object.entries(value)) {
    if (!NAME.test(board) || board.startsWith("__") || !isObject(devices)) continue;
    for (const device of ["phone", "desktop"] as const) {
      const zones = devices[device];
      if (!Array.isArray(zones) || zones.length !== ZONES[device]) continue;
      if (!zones.every((z) => Array.isArray(z) && z.every((id) => typeof id === "string" && id.length > 0 && id.length <= 80))) continue;
      (out[board] ??= {})[device] = zones as Layout;
    }
  }
  return out;
}

export function defaultLayout(cards: CardSpec[], device: Device): Layout {
  const zones: Layout = Array.from({ length: ZONES[device] }, () => []);
  for (const c of cards) zones[device === "phone" ? 0 : c.zone].push(c.id);
  return zones;
}

/**
 * The saved layout for the cards the page has now. A card the save doesn't know (new since) joins its default zone. An
 * id the page doesn't have right now is kept, so a card that is only sometimes there keeps its place.
 */
export function layoutFor(saved: Layout | undefined, cards: CardSpec[], device: Device): Layout {
  if (!saved) return defaultLayout(cards, device);
  const zones = saved.map((z) => [...z]);
  const known = new Set(zones.flat());
  for (const c of cards) if (!known.has(c.id)) zones[device === "phone" ? 0 : c.zone].push(c.id);
  return zones;
}

export const sameLayout = (a: Layout, b: Layout) => JSON.stringify(a) === JSON.stringify(b);

const without = (layout: Layout, id: string) => layout.map((z) => z.filter((x) => x !== id));
const zoneOf = (layout: Layout, id: string) => layout.findIndex((z) => z.includes(id));

/** Puts `id` just before or after `target`, in the target's zone. */
export function moveNextTo(layout: Layout, id: string, target: string, after: boolean): Layout {
  if (id === target) return layout;
  const next = without(layout, id);
  const zone = zoneOf(next, target);
  if (zone < 0) return layout;
  next[zone].splice(next[zone].indexOf(target) + (after ? 1 : 0), 0, id);
  return next;
}

export function moveToZone(layout: Layout, id: string, zone: number): Layout {
  const next = without(layout, id);
  next[zone]?.push(id);
  return next[zone] ? next : layout;
}

/**
 * Where an arrow button takes a card, or null when it can't go that way. Cards not on screen (another tab, nothing to
 * show) are stepped over. On desktop a full-width card also steps over the columns.
 */
export function step(layout: Layout, id: string, direction: Direction, visible: ReadonlySet<string>): Layout | null {
  const zone = zoneOf(layout, id);
  if (zone < 0) return null;
  const columns = layout.length === 4;
  if (direction === "left") return columns && zone === 2 ? moveToZone(layout, id, 1) : null;
  if (direction === "right") return columns && zone === 1 ? moveToZone(layout, id, 2) : null;
  const shown = layout[zone].filter((x) => x === id || visible.has(x));
  const neighbour = shown[shown.indexOf(id) + (direction === "up" ? -1 : 1)];
  if (neighbour) return moveNextTo(layout, id, neighbour, direction === "down");
  if (columns && direction === "down" && zone === 0) {
    const next = without(layout, id);
    next[3].unshift(id);
    return next;
  }
  if (columns && direction === "up" && zone === 3) return moveToZone(layout, id, 0);
  return null;
}
