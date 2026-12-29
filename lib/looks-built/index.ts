import { home } from "./home";
import { itinerary } from "./itinerary";
import { places } from "./places";
import { stays } from "./stays";
import { flights } from "./flights";
import { spend } from "./spend";
import { pack } from "./pack";
import { settings } from "./settings";
import { style } from "./style";

const pages = { home, itinerary, places, stays, flights, spend, pack, settings, style };

/** "page.part" -> built option ids. */
export const BUILT: Record<string, readonly string[]> = Object.fromEntries(
  Object.entries(pages).flatMap(([page, parts]) => Object.entries(parts).map(([part, ids]) => [`${page}.${part}`, ids])),
);
