/*
 * "Arrange cards": the order an account gave a page's cards, separately for phone and desktop.
 * A page's layout never changes: it has one slot per card, and arranging only changes which card sits in which slot.
 * A saved order lists card ids; the first card sits in the first slot, and so on. It is stored as one list per device.
 * Older desktop saves have four lists (full width, left column, right column, full width); they are read as one.
 */

export type Device = "phone" | "desktop";
export type SavedArrange = { [board: string]: { phone?: string[][]; desktop?: string[][] } };
export type Direction = "up" | "down" | "left" | "right";
export type Box = { left: number; top: number; right: number; bottom: number };

const LISTS: Record<Device, number[]> = { phone: [1], desktop: [1, 4] };
const NAME = /^[\w:.& '-]{1,60}$/;
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Reads a stored or untrusted value, keeping only well-formed boards and ids. */
export function parseArrange(value: unknown): SavedArrange {
  const out: SavedArrange = {};
  if (!isObject(value)) return out;
  for (const [board, devices] of Object.entries(value)) {
    if (!NAME.test(board) || board.startsWith("__") || !isObject(devices)) continue;
    for (const device of ["phone", "desktop"] as const) {
      const lists = devices[device];
      if (!Array.isArray(lists) || !LISTS[device].includes(lists.length)) continue;
      if (!lists.every((z) => Array.isArray(z) && z.every((id) => typeof id === "string" && id.length > 0 && id.length <= 80))) continue;
      (out[board] ??= {})[device] = lists as string[][];
    }
  }
  return out;
}

/** Row by row: the left card, then the one beside it. */
const readRows = (left: string[], right: string[]) =>
  Array.from({ length: Math.max(left.length, right.length) }, (_, i) => [left[i], right[i]]).flat().filter((id) => id !== undefined);

/**
 * The saved order for the cards the page has now (`cards`, in their own order). A card the save doesn't know (new since)
 * goes after the card it normally follows. An id the page doesn't have right now is kept, so a card that is only
 * sometimes there keeps its place.
 */
export function orderFor(saved: string[][] | undefined, cards: string[]): string[] {
  if (!saved) return cards;
  const list = saved.length === 4 ? [...saved[0], ...readRows(saved[1], saved[2]), ...saved[3]] : saved.flat();
  const order = [...new Set(list)];
  cards.forEach((id, i) => {
    if (!order.includes(id)) order.splice(i === 0 ? 0 : order.indexOf(cards[i - 1]) + 1, 0, id);
  });
  return order;
}

/** Which card sits in each slot. A slot is named after the card that is in it until the page is arranged. */
export function seat(order: string[], cards: string[]): Map<string, string> {
  const here = order.filter((id) => cards.includes(id));
  return new Map(cards.map((slot, i) => [slot, here[i]]));
}

/** Two cards trade places; nothing else moves. */
export function swap(order: string[], a: string, b: string): string[] {
  if (!order.includes(a) || !order.includes(b)) return order;
  return order.map((id) => (id === a ? b : id === b ? a : id));
}

const overlap = (a1: number, a2: number, b1: number, b2: number) => Math.min(a2, b2) - Math.max(a1, b1);

/** The card an arrow trades places with: the nearest one on that side, as the cards sit on screen. Null at the edge. */
export function neighbour(boxes: ReadonlyMap<string, Box>, id: string, direction: Direction): string | null {
  const me = boxes.get(id);
  if (!me) return null;
  let best: { id: string; gap: number; shared: number } | null = null;
  for (const [other, b] of boxes) {
    if (other === id) continue;
    const vertical = direction === "up" || direction === "down";
    const gap = { up: me.top - b.bottom, down: b.top - me.bottom, left: me.left - b.right, right: b.left - me.right }[direction];
    const shared = vertical ? overlap(me.left, me.right, b.left, b.right) : overlap(me.top, me.bottom, b.top, b.bottom);
    if (gap < -1 || shared <= 1) continue;
    if (!best || gap < best.gap - 1 || (gap <= best.gap + 1 && shared > best.shared)) best = { id: other, gap, shared };
  }
  return best?.id ?? null;
}
