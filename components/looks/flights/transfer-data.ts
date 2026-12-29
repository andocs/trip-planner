/** What the transfer looks read from a transfer's free text. Nothing is guessed: when the text is unclear, there is no answer. */

const CURRENCY = /^(?:[A-Z]{3}|[A-Z]{0,2}\p{Sc})?$/iu;

/** The sum of the written costs, or null unless every one is a plain amount in the same currency. Blanks are skipped. */
export function sumCosts(costs: (string | null)[]): string | null {
  let total = 0;
  let unit: { before: string; after: string } | null = null;
  for (const raw of costs) {
    const text = raw?.trim().replace(/\s+total$/i, "");
    if (!text) continue;
    const m = /^([^\d]*?)(\s*)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\s*)([^\d]*)$/.exec(text);
    if (!m) return null;
    const [, pre, preGap, whole, fraction = "", postGap, post] = m;
    if (!CURRENCY.test(pre) || !CURRENCY.test(post)) return null;
    const next = { before: pre ? pre + preGap : "", after: post ? postGap + post : "" };
    if (unit && (unit.before + unit.after).toUpperCase().replace(/\s/g, "") !== (pre + post).toUpperCase()) return null;
    unit ??= next;
    total += Number(whole.replaceAll(",", "") + fraction);
  }
  return unit ? `${unit.before}${total.toLocaleString("en-US", { maximumFractionDigits: 2 })}${unit.after}` : null;
}

/** "Hanoi → Sapa (sleeper bus)" or "Airport to Hotel" as two places; null for anything else. */
export function routeEnds(route: string): [string, string] | null {
  const parts = route
    .replace(/\s*\([^)]*\)\s*$/, "")
    .split(/\s*(?:→|->|–|—)\s*|\s+-\s+|\s+to\s+/i)
    .map((p) => p.trim());
  return parts.length === 2 && parts[0] && parts[1] ? [parts[0], parts[1]] : null;
}

/** The transfers as places and the legs between them; several options for one leg share it. The rest are "loose". */
export function networkOf<T extends { route: string }>(transfers: T[]) {
  const cities: string[] = [];
  const legs: { from: string; to: string; items: T[] }[] = [];
  const loose: T[] = [];
  const city = (name: string) => {
    const found = cities.find((c) => c.toLowerCase() === name.toLowerCase());
    if (found) return found;
    cities.push(name);
    return name;
  };
  for (const t of transfers) {
    const ends = routeEnds(t.route);
    if (!ends) {
      loose.push(t);
      continue;
    }
    const from = city(ends[0]);
    const to = city(ends[1]);
    const leg = legs.find((l) => l.from === from && l.to === to);
    if (leg) leg.items.push(t);
    else legs.push({ from, to, items: [t] });
  }
  return { cities, legs, loose };
}
