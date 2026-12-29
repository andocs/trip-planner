"use client";

import { seriesColor } from "@/components/home/chart-data";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";

/** "Spend Share": one bar showing where the spend went, then a line per category (tap to edit). */
export function ShareList({ budget, onEdit }: { budget: Budget; onEdit: (c: Row<"categories">) => void }) {
  const cur = useTrip().home_currency;
  const canEdit = useCanEdit();
  const total = budget.lines.reduce((s, l) => s + l.spent, 0);
  const color = (i: number) => (budget.lines[i].category ? seriesColor(i) : "var(--muted)");

  return (
    <>
      <p className="mt-2 font-mono text-xs font-bold tracking-widest text-fg-muted uppercase">Where the spend went</p>
      <div className="mt-2 flex h-5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        {budget.lines.map(
          (l, i) =>
            l.spent > 0 && (
              <span key={l.id ?? "none"} style={{ width: `${(l.spent / total) * 100}%`, background: color(i) }} />
            ),
        )}
      </div>
      <ul className="mt-2">
        {budget.lines.map((l, i) => {
          const over = l.left !== null && l.left < 0;
          const body = (
            <>
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: color(i) }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{l.name}</span>
                <span className="block text-xs text-fg-muted tabular-nums">
                  {l.planned === null ? (
                    l.category ? (
                      "No planned amount"
                    ) : (
                      "Expenses without a category"
                    )
                  ) : (
                    <>
                      of {formatMoney(l.planned, cur)} ·{" "}
                      <span className={over ? "font-semibold text-danger" : undefined}>
                        {over ? `${formatMoney(-l.left!, cur)} over` : `${formatMoney(l.left, cur)} left`}
                      </span>
                    </>
                  )}
                </span>
              </span>
              <span className="shrink-0 font-mono text-xs font-bold text-fg-muted">
                {l.spent > 0 ? formatPercent((l.spent / total) * 100) : ""}
              </span>
              <span className="shrink-0 text-right text-sm font-bold tabular-nums">{formatMoney(l.spent, cur)}</span>
            </>
          );
          return (
            <li key={l.id ?? "none"}>
              {l.category && canEdit ? (
                <button
                  type="button"
                  onClick={() => onEdit(l.category!)}
                  aria-label={`Edit ${l.name}`}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-1 py-1.5 text-left transition-colors hover:bg-surface-2"
                >
                  {body}
                </button>
              ) : (
                <div className="flex min-h-11 items-center gap-2.5 px-1 py-1.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
