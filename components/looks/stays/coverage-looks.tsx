"use client";

import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { formatDay } from "@/lib/format";
import type { Stay } from "@/lib/stays";
import { cn } from "@/lib/utils";
import type { TripDay } from "./coverage";

function Section({ title, aside, children }: { title: string; aside: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-[calc(22px*var(--rs,1))] bg-surface p-4 shadow-card lg:px-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold tracking-tight">{title}</h2>
        <span className="font-mono text-[13px] font-bold text-fg-muted">{aside}</span>
      </div>
      {children}
    </section>
  );
}

const day = (date: string) => formatDay(date, "d MMM");

/** "Night Segments", "Stay Timeline" and "Still to Find". `stays` are the ones still on (not cancelled). */
export function CoverageLook({
  look,
  days,
  stays,
  onFind,
}: {
  look: "segments" | "gantt" | "gaps";
  days: TripDay[];
  stays: Stay[];
  /** Left out for viewers: the nights to find are then read only. */
  onFind?: () => void;
}) {
  const nights = days.filter((d) => d.kind !== "end");
  const covered = nights.filter((d) => d.kind === "covered").length;
  const gaps = nights.filter((d) => d.kind === "gap");
  const nightWord = (n: number) => (n === 1 ? "night" : "nights");
  const gapLine =
    gaps.length === 0
      ? "Every night has a stay."
      : `${gaps.length} ${nightWord(gaps.length)} with no stay yet: ${gaps.map((d) => day(d.date)).join(", ")}`;

  if (look === "segments")
    return (
      <Section title="Nights covered" aside={`${covered} of ${nights.length}`}>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
          {nights.map((d) => (
            <li
              key={d.date}
              className={cn(
                "flex h-13 items-end justify-center rounded-[calc(14px*var(--rs,1))] pb-1.5 font-mono text-xs font-bold",
                d.kind === "covered" ? "bg-teal-tint text-fg" : "lk-sgap text-fg",
              )}
            >
              <span aria-hidden>{formatDay(d.date, "d")}</span>
              <span className="sr-only">{`${day(d.date)}: ${d.kind === "covered" ? "covered by a stay" : "no stay yet"}`}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-fg-muted">{gapLine}</p>
      </Section>
    );

  if (look === "gantt") {
    // Each bar is the run of trip nights the stay covers; a stay with no nights inside the trip has no bar.
    const rows = stays.map((s) => {
      const own = nights.flatMap((d, i) => (s.check_in && s.check_out && s.check_in <= d.date && d.date < s.check_out ? [i] : []));
      return { stay: s, first: own[0] ?? 0, length: own.length };
    });
    return (
      <Section title="Stay timeline" aside={`${day(days[0].date)} – ${day(days[days.length - 1].date)}`}>
        <ul className="grid gap-2.5">
          {rows.map(({ stay, first, length }) => (
            <li key={stay.id} className="grid items-center gap-x-3 gap-y-1 lg:grid-cols-[200px_1fr]">
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{stay.hotel}</span>
                <span className="block truncate text-xs text-fg-muted">
                  {[stay.city, stay.check_in && stay.check_out ? `${day(stay.check_in)} → ${day(stay.check_out)}` : "Dates not set"]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              <span className="relative block h-4 rounded-full bg-surface-2" aria-hidden>
                {length > 0 && (
                  <span
                    className="absolute inset-y-0 rounded-full bg-teal"
                    style={{ left: `${(first / nights.length) * 100}%`, width: `${(length / nights.length) * 100}%` }}
                  />
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-fg-muted">{gapLine}</p>
      </Section>
    );
  }

  const chip = "flex min-h-11 items-center gap-2.5 rounded-[calc(18px*var(--rs,1))] bg-surface-2 px-4 py-2 text-left";
  const inside = (date: string) => (
    <span>
      <b className="block font-display text-[15px] font-extrabold">{day(date)}</b>
      <span className="block text-xs text-fg-muted">night of {day(date)}</span>
    </span>
  );
  return (
    <Section title="Still to find" aside={`${gaps.length} ${nightWord(gaps.length)}`}>
      {gaps.length === 0 ? (
        <p className="text-sm text-fg-muted">{gapLine}</p>
      ) : (
        <ul className="flex flex-wrap gap-2.5">
          {gaps.map((d) => (
            <li key={d.date}>
              {onFind ? (
                <button type="button" onClick={onFind} aria-label={`Add a stay for the night of ${day(d.date)}`} className={cn(chip, "hover:bg-teal-tint")}>
                  {inside(d.date)}
                  <Plus className="size-4 text-teal" aria-hidden />
                </button>
              ) : (
                <div className={chip}>{inside(d.date)}</div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
