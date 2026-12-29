/** What the Summary Strip header shows: the airports in order and the first and last travel dates ("" when unknown). */
export function routeSummary(groups: { from: string; to: string; date: string }[]) {
  const chain: string[] = [];
  for (const g of groups) {
    const from = g.from || "???";
    if (chain[chain.length - 1] !== from) chain.push(from);
    chain.push(g.to || "???");
  }
  const dates = groups.map((g) => g.date).filter(Boolean).sort();
  return { chain, first: dates[0] ?? "", last: dates[dates.length - 1] ?? "" };
}
