"use client";

import { seriesColor } from "@/components/home/chart-data";
import { formatMoney } from "@/lib/format";
import type { Row } from "@/lib/queries/table";

type Category = Row<"categories">;

/** Budget categories as tiles, bars, a donut or a table. Each category stays a button that opens its edit sheet. */
export function CategoryViews({
  kind,
  categories,
  currency,
  onEdit,
  limit,
}: {
  kind: "tiles" | "bars" | "donut" | "table";
  categories: Category[];
  currency: string;
  onEdit: (c: Category) => void;
  /** Lists only the first few; scales and totals still count them all. */
  limit?: number;
}) {
  const value = (c: Category) => Number(c.planned ?? 0);
  const total = categories.reduce((s, c) => s + value(c), 0);
  const max = Math.max(1, ...categories.map(value));
  const amount = (c: Category) => (c.planned === null ? "No plan" : formatMoney(c.planned, currency));
  const shown = categories.slice(0, limit);
  const props = (c: Category) => ({ type: "button" as const, onClick: () => onEdit(c), "aria-label": `Edit ${c.name}` });
  const dot = (i: number) => (
    <span className="size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(i) }} aria-hidden />
  );

  if (kind === "tiles")
    return (
      <ul className="mt-3 flex flex-wrap gap-2">
        {shown.map((c, i) => (
          <li key={c.id} className="max-w-full min-w-0" style={{ flex: `${(0.7 + Math.sqrt(value(c) / max) * 2.2).toFixed(2)} 1 8rem` }}>
            <button
              {...props(c)}
              className="flex min-h-20 w-full flex-col items-start gap-1 rounded-[calc(18px*var(--rs,1))] px-3.5 py-3 text-left"
              style={{ background: `color-mix(in srgb, ${seriesColor(i)} 14%, var(--surface))` }}
            >
              <span className="max-w-full font-bold break-words">{c.name}</span>
              <span className="text-xs text-fg-muted tabular-nums">{amount(c)}</span>
            </button>
          </li>
        ))}
      </ul>
    );

  if (kind === "bars")
    return (
      <ul className="mt-2">
        {shown.map((c, i) => (
          <li key={c.id}>
            <button
              {...props(c)}
              className="grid min-h-11 w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-1 text-left text-sm hover:bg-surface-2"
            >
              <span className="truncate">{c.name}</span>
              <span className="block h-[7px] overflow-hidden rounded-full bg-surface-2" aria-hidden>
                <span className="block h-full" style={{ width: `${(value(c) / max) * 100}%`, background: seriesColor(i) }} />
              </span>
              <span className="text-right font-mono text-xs font-bold whitespace-nowrap tabular-nums">{amount(c)}</span>
            </button>
          </li>
        ))}
      </ul>
    );

  if (kind === "donut") {
    const radius = 56;
    const around = 2 * Math.PI * radius;
    return (
      <div className="mt-3">
        <div className="relative mx-auto size-[150px]">
          <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden>
            <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--soft)" strokeWidth="18" />
            {categories.map((c, i) => {
              if (!value(c) || !total) return null;
              const before = categories.slice(0, i).reduce((s, x) => s + value(x), 0);
              return (
                <circle
                  key={c.id}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seriesColor(i)}
                  strokeWidth="18"
                  strokeDasharray={`${(value(c) / total) * around} ${around}`}
                  strokeDashoffset={(-before / total) * around}
                />
              );
            })}
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            <b className="font-display text-sm font-extrabold break-words">{formatMoney(total, currency)}</b>
            <span className="text-xs text-fg-muted">planned</span>
          </p>
        </div>
        <ul className="mt-3">
          {shown.map((c, i) => (
            <li key={c.id}>
              <button {...props(c)} className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-1 text-left text-sm hover:bg-surface-2">
                {dot(i)}
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                <span className="font-mono text-xs font-bold whitespace-nowrap tabular-nums">{amount(c)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <table className="mt-2 w-full table-fixed text-sm">
      <thead className="sr-only">
        <tr>
          <th>Category</th>
          <th>Planned</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {shown.map((c, i) => (
          <tr key={c.id}>
            <td>
              <button {...props(c)} className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-1 text-left hover:bg-surface-2">
                {dot(i)}
                <span className="min-w-0 truncate">{c.name}</span>
              </button>
            </td>
            <td className="w-2/5 pr-1 text-right font-mono text-xs font-bold break-words tabular-nums">{amount(c)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
