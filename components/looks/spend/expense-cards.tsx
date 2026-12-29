"use client";

import { BedDouble, Bus, CircleDot, Plane, ShoppingBag, Ticket, Utensils, type LucideIcon } from "lucide-react";
import { seriesColor } from "@/components/home/chart-data";
import { useTrip } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-chip";
import { SwipeRow } from "@/components/ui/swipe-row";
import { homeAmount, isPlannedExpense } from "@/lib/calc";
import { formatDay, formatMoney } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";

type Expense = Row<"expenses">;

const ICONS: [RegExp, LucideIcon][] = [
  [/flight/i, Plane],
  [/accom|stay|hotel/i, BedDouble],
  [/food/i, Utensils],
  [/transport/i, Bus],
  [/activ/i, Ticket],
  [/shop/i, ShoppingBag],
];

/** One card per expense: category tile, description, date and category, who paid, amount. */
export function ExpenseCards({
  budget,
  expenses,
  onEdit,
  onRemove,
}: {
  budget: Budget;
  expenses: Expense[];
  onEdit: (e: Expense) => void;
  onRemove: (e: Expense) => void;
}) {
  const trip = useTrip();
  return (
    <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-2.5">
      {expenses.map((e) => {
        const c = budget.categories.findIndex((x) => x.id === e.category_id);
        const category = budget.categories[c]?.name;
        const t = budget.travelers.findIndex((x) => x.id === e.paid_by);
        const paidBy = t >= 0 ? `paid by ${budget.travelers[t].name}` : "payer not set";
        const Icon = ICONS.find(([re]) => re.test(category ?? ""))?.[1] ?? CircleDot;
        return (
          <SwipeRow
            key={e.id}
            className="sp-card"
            label={`${e.description}, ${formatMoney(e.amount, e.currency)}. Edit`}
            onOpen={() => onEdit(e)}
            onSwipeDelete={() => onRemove(e)}
          >
            <span
              className="sp-tile"
              style={{ "--c": c >= 0 ? seriesColor(c) : "var(--muted)" } as React.CSSProperties}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-snug font-bold break-words">{e.description}</span>
              <span className="block text-xs text-fg-muted">
                {formatDay(e.spent_on)} · {category ?? "No category"}
              </span>
              {isPlannedExpense(e) && <StatusBadge status="Planned" className="mt-1" />}
            </span>
            <span className="shrink-0" title={paidBy}>
              {t >= 0 ? (
                <Avatar name={budget.travelers[t].name} index={t} className="size-7 text-[11px]" />
              ) : (
                <span className="grid size-7 place-items-center rounded-full bg-surface text-xs font-bold" aria-hidden>
                  ?
                </span>
              )}
              <span className="sr-only">{paidBy}</span>
            </span>
            <span className="shrink-0 pr-2 text-right tabular-nums">
              <span className="block text-sm font-extrabold">
                {formatMoney(homeAmount(e, trip), trip.home_currency)}
              </span>
              {e.currency !== trip.home_currency && (
                <span className="block text-xs text-fg-muted">{formatMoney(e.amount, e.currency)}</span>
              )}
            </span>
          </SwipeRow>
        );
      })}
    </ul>
  );
}
