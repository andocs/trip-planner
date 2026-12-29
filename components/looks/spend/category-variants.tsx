"use client";

import type { CSSProperties, ReactNode } from "react";
import { seriesColor } from "@/components/home/chart-data";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget, CategoryLine } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

type Edit = (c: Row<"categories">) => void;

/** Rings, Tiles, Budget Table and Compact Rows. Every category is still a button that edits it. */
export function CategoryVariant({
  variant,
  budget,
  onEdit,
}: {
  variant: "rings" | "tiles" | "table" | "compact";
  budget: Budget;
  onEdit: Edit;
}) {
  const cur = useTrip().home_currency;
  const money = (n: number) => formatMoney(n, cur);
  const plain = (n: number) => money(n).split(" ").slice(1).join(" ");
  const color = (l: CategoryLine, i: number) => (l.category ? seriesColor(i) : "var(--muted)");
  const over = (l: CategoryLine) => l.left !== null && l.left < 0;
  const used = (l: CategoryLine) => Math.max(0, Math.min(100, l.percent ?? 0));
  const status = (l: CategoryLine) =>
    l.left === null ? "No plan" : over(l) ? `${money(-l.left)} over` : `${money(l.left)} left`;
  const bar = (l: CategoryLine, i: number) => (
    <span className="block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
      <span className="block h-full" style={{ width: `${used(l)}%`, background: color(l, i) }} />
    </span>
  );

  if (variant === "rings")
    return (
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
        {budget.lines.map((l, i) => (
          <li key={l.id ?? "none"} className="min-w-0">
            <Tap line={l} onEdit={onEdit} className="flex h-full w-full flex-col items-center rounded-xl p-1 text-center">
              <span className="relative grid size-16 place-items-center">
                <svg viewBox="0 0 66 66" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="33" cy="33" r="29" fill="none" strokeWidth="7" className="stroke-surface-2" />
                  {used(l) > 0 && (
                    <circle
                      cx="33"
                      cy="33"
                      r="29"
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={`${used(l)} 100`}
                      stroke={color(l, i)}
                    />
                  )}
                </svg>
                <span className={cn("text-sm font-extrabold", over(l) && "text-danger")}>
                  {l.planned === null ? "–" : formatPercent(l.percent ?? 0)}
                </span>
              </span>
              <span className="mt-1 text-sm leading-tight font-semibold break-words">{l.name}</span>
              <span className="text-xs text-fg-muted tabular-nums">{money(l.spent)}</span>
              <span className={cn("text-xs", over(l) ? "font-semibold text-danger" : "text-fg-muted")}>{status(l)}</span>
            </Tap>
          </li>
        ))}
      </ul>
    );

  if (variant === "tiles") {
    const most = Math.max(1, ...budget.lines.map((l) => l.planned ?? 0));
    return (
      <ul className="mt-3 flex flex-wrap gap-2">
        {budget.lines.map((l, i) => (
          <li
            key={l.id ?? "none"}
            className="min-w-0 basis-32"
            style={{ flexGrow: 0.6 + Math.sqrt((l.planned ?? 0) / most) * 2.4 }}
          >
            <Tap
              line={l}
              onEdit={onEdit}
              className="sp-cat-tile flex h-full min-h-24 w-full flex-col gap-1 p-3 text-left"
              style={{ "--c": color(l, i) } as CSSProperties}
            >
              <span className="text-sm font-bold break-words">{l.name}</span>
              <span className="text-xs tabular-nums">
                {money(l.spent)}
                {l.planned === null ? " · no plan" : ` of ${money(l.planned)}`}
              </span>
              {over(l) && <span className="text-xs font-semibold text-danger">{status(l)}</span>}
              <span className="mt-auto block pt-1">{bar(l, i)}</span>
            </Tap>
          </li>
        ))}
      </ul>
    );
  }

  if (variant === "table")
    return (
      <table className="mt-3 w-full table-fixed text-xs tabular-nums">
        <caption className="sr-only">Planned, spent and left per category, in {cur}</caption>
        <thead>
          <tr className="font-mono text-fg-muted uppercase">
            <th scope="col" className="w-[31%] py-1.5 text-left font-bold">
              {cur}
            </th>
            <th scope="col" className="py-1.5 text-right font-bold">
              Planned
            </th>
            <th scope="col" className="py-1.5 text-right font-bold">
              Spent
            </th>
            <th scope="col" className="py-1.5 text-right font-bold">
              Left
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {budget.lines.map((l, i) => (
            <tr key={l.id ?? "none"}>
              <th scope="row" className="text-left text-sm font-semibold">
                <Tap line={l} onEdit={onEdit} className="flex min-h-11 w-full items-center gap-1.5 rounded-lg text-left">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: color(l, i) }} aria-hidden />
                  <span className="min-w-0 break-words">{l.name}</span>
                </Tap>
              </th>
              <td className="pl-1 text-right break-words">{l.planned === null ? "–" : plain(l.planned)}</td>
              <td className="pl-1 text-right break-words">{plain(l.spent)}</td>
              <td className={cn("pl-1 text-right break-words", over(l) && "font-semibold text-danger")}>
                {l.left === null ? "–" : plain(l.left)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );

  return (
    <ul className="mt-2">
      {budget.lines.map((l, i) => (
        <li key={l.id ?? "none"}>
          <Tap
            line={l}
            onEdit={onEdit}
            className="grid min-h-11 w-full grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,2fr)] items-center gap-2 rounded-lg px-1 text-left"
          >
            <span className="truncate text-sm font-semibold">{l.name}</span>
            {bar(l, i)}
            <span className={cn("text-right font-mono text-xs font-bold break-words tabular-nums", over(l) && "text-danger")}>
              {plain(l.spent)}
              {over(l) && <span className="sr-only"> ({status(l)})</span>}
            </span>
          </Tap>
        </li>
      ))}
    </ul>
  );
}

/** A button that edits the category for people who can; plain content otherwise. */
function Tap({
  line,
  onEdit,
  className,
  style,
  children,
}: {
  line: CategoryLine;
  onEdit: Edit;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const canEdit = useCanEdit();
  return line.category && canEdit ? (
    <button type="button" onClick={() => onEdit(line.category!)} aria-label={`Edit ${line.name}`} className={className} style={style}>
      {children}
    </button>
  ) : (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
