"use client";

import { Plane } from "lucide-react";
import { formatDay } from "@/lib/format";
import type { FlightGroup } from "@/lib/flights";
import type { Row } from "@/lib/queries/table";

const mono = "font-mono text-xs font-bold tracking-[0.12em] text-fg-muted uppercase";
const title = "font-display text-lg font-extrabold tracking-tight";

/** The "Route Chip", "Date Tile", "Rule Label" and "Solid Tag" headings over one leg. The h3 keeps the route. */
export default function LegLabel({ variant, group: g }: { variant: string; group: FlightGroup<Row<"flights">> }) {
  const from = g.from || "???";
  const to = g.to || "???";
  const date = g.date ? formatDay(g.date, "MMM d") : "";
  const options = g.items.length > 1 ? `${g.items.length} options` : "";
  const words = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ");

  if (variant === "route")
    return (
      <li className="flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-2">
        <h3 className="inline-flex min-h-9 items-center gap-2.5 rounded-full bg-surface px-4 py-1.5 font-mono text-[15px] font-extrabold shadow-card">
          {from}
          <Plane className="size-4 shrink-0 text-teal" aria-hidden />
          <span className="sr-only">to</span>
          {to}
        </h3>
        <span className="text-sm text-fg-muted">{words(g.label, date, options)}</span>
      </li>
    );

  if (variant === "date")
    return (
      <li className="flex items-center gap-3.5 pt-2">
        <span className="grid size-14 shrink-0 place-content-center rounded-2xl bg-surface text-center shadow-card">
          {g.date ? (
            <>
              <span className={mono}>{formatDay(g.date, "MMM")}</span>
              <b className="font-display text-xl leading-none font-extrabold">{formatDay(g.date, "d")}</b>
            </>
          ) : (
            <Plane className="size-5 text-fg-muted" aria-hidden />
          )}
        </span>
        <span className="min-w-0">
          <h3 className={title}>
            {from} to {to}
          </h3>
          <span className={mono}>{words(g.label, options)}</span>
        </span>
      </li>
    );

  if (variant === "rule")
    return (
      <li className="lk-leg-rule flex items-center gap-3 pt-2">
        <h3 className={`${mono} min-w-0 text-center`}>
          {g.label && `${g.label} · `}
          {from}
          <span aria-hidden> → </span>
          <span className="sr-only"> to </span>
          {to}
          {words("", date, options) && ` · ${words(date, options)}`}
        </h3>
      </li>
    );

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2">
      {g.label && (
        <span className="rounded-lg bg-board px-3.5 py-1.5 font-mono text-xs font-extrabold tracking-[0.12em] text-board-digit uppercase">
          {g.label}
        </span>
      )}
      <h3 className="font-display text-xl font-extrabold tracking-tight">
        {from} to {to}
      </h3>
      <span className="text-sm text-fg-muted">{words(date, options)}</span>
    </li>
  );
}
