"use client";

import type { ReactNode } from "react";
import type { Stay } from "@/lib/stays";

/** "By City" layout: a section per city, in the order the cities are first stayed in. */
export function CityGroups({ stays, renderStay }: { stays: Stay[]; renderStay: (s: Stay) => ReactNode }) {
  const cities = new Map<string, Stay[]>();
  for (const s of stays) {
    const city = s.city?.trim() || "No city";
    cities.set(city, [...(cities.get(city) ?? []), s]);
  }
  return (
    <div className="space-y-5">
      {[...cities].map(([city, own]) => (
        <section key={city} aria-label={city} className="space-y-3">
          <h2 className="flex items-center gap-3 font-display text-[22px] font-extrabold tracking-tight">
            <span className="size-3 rounded-full bg-teal" aria-hidden />
            {city}
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[13px] text-fg-muted">
              {own.length}
              <span className="sr-only"> {own.length === 1 ? "stay" : "stays"}</span>
            </span>
          </h2>
          <ul className="grid gap-4 lg:grid-cols-3 lg:gap-5">{own.map(renderStay)}</ul>
        </section>
      ))}
    </div>
  );
}
