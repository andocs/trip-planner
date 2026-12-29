"use client";

import type { ReactNode } from "react";
import { formatPercent } from "@/lib/format";

export type ProgressPart = { name: string; done: number; total: number };

/** "Ring", "Segments", "Section Chips" and "Flap Board" progress. `children` sits at the top right. */
export function ProgressAlt({
  variant,
  done,
  total,
  percent,
  verb,
  label,
  parts,
  note,
  children,
}: {
  variant: string;
  done: number;
  total: number;
  percent: number;
  verb: "packed" | "bought";
  /** Accessible name of the progress bar. */
  label: string;
  parts: ProgressPart[];
  note?: string;
  children?: ReactNode;
}) {
  const sentence = `${done} of ${total} ${verb}`;
  const bar = {
    role: "progressbar",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": Math.round(percent),
  } as const;
  const r = 50;
  const c = 2 * Math.PI * r;
  const segments = Math.min(total, 40);

  return (
    <section className={variant === "board" ? "pk-prog pk-prog-board" : "pk-prog"}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {variant === "ring" && (
            <div className="flex items-center gap-4">
              <div className="relative grid size-28 shrink-0 place-items-center" {...bar}>
                <svg viewBox="0 0 112 112" className="absolute inset-0 -rotate-90 text-teal" aria-hidden>
                  <circle cx="56" cy="56" r={r} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="11" />
                  {percent > 0 && (
                    <circle
                      cx="56"
                      cy="56"
                      r={r}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={c * (1 - percent / 100)}
                    />
                  )}
                </svg>
                <span className="font-display text-2xl font-extrabold tabular-nums">{formatPercent(percent)}</span>
              </div>
              <p className="min-w-0 font-display text-2xl font-extrabold">{sentence}</p>
            </div>
          )}
          {variant === "seg" && (
            <>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <p className="font-extrabold">{sentence}</p>
                <p className="font-mono text-xs font-bold text-fg-muted">{formatPercent(percent)}</p>
              </div>
              <div className="pk-seg" {...bar}>
                {Array.from({ length: segments }, (_, i) => (
                  <span key={i} data-on={i < Math.round((percent / 100) * segments) || undefined} />
                ))}
              </div>
            </>
          )}
          {variant === "chips" && (
            <>
              <p className="mb-2.5 font-extrabold">{sentence}</p>
              <ul className="flex flex-wrap gap-2">
                {parts.map((p) => (
                  <li key={p.name} className="pk-part">
                    <span className="max-w-full truncate text-xs font-semibold text-fg-muted uppercase">{p.name}</span>
                    <span className="font-mono text-lg font-extrabold">
                      {p.done}/{p.total}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {variant === "board" && (
            <>
              <p className="sr-only">{sentence}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-3" {...bar}>
                {(
                  [
                    ["Done", done],
                    ["Of", total],
                    ["To go", total - done],
                  ] as const
                ).map(([name, n]) => (
                  <div key={name} aria-hidden>
                    <p className="mb-1.5 text-xs font-bold uppercase opacity-70">{name}</p>
                    <p className="flex gap-[3px]">
                      {String(n)
                        .split("")
                        .map((d, i) => (
                          <span key={i} className="pk-flap">
                            {d}
                          </span>
                        ))}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
          {note && <p className="mt-2 text-sm opacity-80">{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
