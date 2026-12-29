"use client";

import type { ReactNode } from "react";
import { formatPercent } from "@/lib/format";

/** "Big Percent" progress card, for packed items and bought gifts. `children` sits at the top right. */
export function BigPercent({
  done,
  total,
  percent,
  verb,
  label,
  note,
  children,
}: {
  done: number;
  total: number;
  percent: number;
  verb: "packed" | "bought";
  /** Accessible name of the progress bar. */
  label: string;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <section className="pk-big">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-xs font-bold tracking-widest uppercase opacity-80" aria-hidden>
          {verb}
        </p>
        {children}
      </div>
      <p className="font-display text-6xl leading-none font-extrabold tracking-tight tabular-nums">
        {formatPercent(percent)}
      </p>
      <p className="mt-1.5 opacity-90">
        {done} of {total} {verb} · {total - done} to go
      </p>
      {note && <p className="text-sm opacity-90">{note}</p>}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="pk-big-bar"
      >
        <span style={{ width: `${percent}%` }} />
      </div>
    </section>
  );
}
