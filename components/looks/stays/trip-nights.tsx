import { BedDouble } from "lucide-react";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TripDay } from "./coverage";

/** "Day Strip": one cell per trip day, showing which nights already have a stay. */
export function TripNights({ days }: { days: TripDay[] }) {
  const nights = days.filter((d) => d.kind !== "end");
  const covered = nights.filter((d) => d.kind === "covered").length;
  return (
    <section aria-label="Trip nights" className="rounded-[calc(22px*var(--rs,1))] bg-surface p-4 shadow-card lg:px-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold tracking-tight">Trip nights</h2>
        <span className="font-mono text-[13px] font-bold text-fg-muted">
          {covered} of {nights.length} covered
        </span>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
        {days.map((d) => (
          <li
            key={d.date}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-[calc(14px*var(--rs,1))] py-2 text-fg-muted",
              d.kind === "covered" ? "bg-teal-tint text-fg" : "bg-surface-2",
            )}
          >
            <span className="font-mono text-[11px] font-bold" aria-hidden>
              {formatDay(d.date, "d")}
            </span>
            <span className="grid min-h-[18px] place-items-center font-bold" aria-hidden>
              {d.kind === "covered" ? <BedDouble className="size-4" /> : d.kind === "gap" ? "–" : null}
            </span>
            <span className="sr-only">
              {`${formatDay(d.date, "d MMM")}: ${d.kind === "covered" ? "covered by a stay" : d.kind === "gap" ? "no stay yet" : "last day"}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
