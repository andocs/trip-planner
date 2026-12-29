import { BUILT } from "./looks-built";
import { LOOK_PARTS } from "./looks-parts";

export type LookPage = keyof typeof LOOK_PARTS;
export type LookPart<P extends LookPage> = keyof (typeof LOOK_PARTS)[P] & string;
/** What an account saved: only the parts that differ from the default. */
export type SavedLook = { [page: string]: { [part: string]: string } };
export type PageLook<P extends LookPage> = { [K in LookPart<P>]: string };

/** Today's design. It is always available, because it is what the app already draws. */
export const CURRENT = "current";


const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const optionsOf = (page: LookPage, part: string) => (LOOK_PARTS[page] as Record<string, readonly string[]>)[part];

export function isBuilt(page: LookPage, part: string, id: string, built = BUILT): boolean {
  return id === CURRENT || (built[`${page}.${part}`]?.includes(id) ?? false);
}

/** Reads a stored or untrusted value, keeping only known pages, parts and option ids that differ from the default. */
export function parseLook(value: unknown): SavedLook {
  const out: SavedLook = {};
  if (!isObject(value)) return out;
  for (const page of Object.keys(LOOK_PARTS) as LookPage[]) {
    const picks = own(value, page) ? value[page] : null;
    if (!isObject(picks)) continue;
    for (const part of Object.keys(LOOK_PARTS[page])) {
      const id = own(picks, part) ? picks[part] : null;
      const options = optionsOf(page, part);
      if (typeof id === "string" && id !== options[0] && options.includes(id)) (out[page] ??= {})[part] = id;
    }
  }
  return out;
}

/** What a page actually draws: the account's pick, else the default, else today's design while neither is built. */
export function resolveLook<P extends LookPage>(saved: SavedLook, page: P, built = BUILT): PageLook<P> {
  const out: Record<string, string> = {};
  for (const part of Object.keys(LOOK_PARTS[page])) {
    const wanted = [saved[page]?.[part], optionsOf(page, part)[0]];
    out[part] = wanted.find((id) => !!id && optionsOf(page, part).includes(id) && isBuilt(page, part, id, built)) ?? CURRENT;
  }
  return out as PageLook<P>;
}

/** The saved look with one part changed; choosing the default removes the entry. */
export function withPick<P extends LookPage>(saved: SavedLook, page: P, part: LookPart<P>, id: string): SavedLook {
  return parseLook({ ...saved, [page]: { ...saved[page], [part]: id } });
}
