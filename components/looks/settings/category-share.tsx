"use client";

import { seriesColor } from "@/components/home/chart-data";
import { formatMoney } from "@/lib/format";
import type { Row } from "@/lib/queries/table";

type Category = Row<"categories">;

/** Budget categories as one bar split by each category's share of the planned money, with the list under it. */
export function CategoryShare({
  categories,
  currency,
  onEdit,
  limit,
}: {
  categories: Category[];
  currency: string;
  onEdit: (c: Category) => void;
  /** Lists only the first few; the bar and percentages still count them all. */
  limit?: number;
}) {
  const total = categories.reduce((s, c) => s + Number(c.planned ?? 0), 0);
  const share = (c: Category) => (total > 0 ? (Number(c.planned ?? 0) / total) * 100 : 0);

  return (
    <div className="mt-2">
      <div className="flex h-[18px] overflow-hidden rounded-full bg-surface-2" aria-hidden>
        {categories.map((c, i) =>
          share(c) > 0 ? <span key={c.id} style={{ width: `${share(c)}%`, background: seriesColor(i) }} /> : null,
        )}
      </div>
      <ul className="mt-2">
        {categories.slice(0, limit).map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onEdit(c)}
              aria-label={`Edit ${c.name}`}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-1 text-left text-sm transition-colors hover:bg-surface-2"
            >
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(i) }} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              {share(c) > 0 && (
                <span className="font-mono text-xs font-bold text-fg-muted tabular-nums">{Math.round(share(c))}%</span>
              )}
              <span className="font-mono text-xs font-bold whitespace-nowrap tabular-nums">
                {c.planned === null ? "No plan" : formatMoney(c.planned, currency)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
