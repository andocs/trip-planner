"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useLook } from "@/components/look";
import { ExpenseCards } from "@/components/looks/spend/expense-cards";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { StatusBadge } from "@/components/ui/status-chip";
import { SwipeRow } from "@/components/ui/swipe-row";
import { homeAmount, isPlannedExpense } from "@/lib/calc";
import { formatDay, formatMoney } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

type Expense = Row<"expenses">;

const ExpenseVariant = dynamic(() =>
  import("@/components/looks/spend/expense-variants").then((m) => m.ExpenseVariant),
);

/** The expenses themselves (not the filters), in whichever look is picked. `expenses` must be non-empty. */
export function ExpenseList({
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
  const canEdit = useCanEdit();
  const look = useLook("spend").expenses;
  const cards = look === "cards";

  const catName = useMemo(() => new Map(budget.categories.map((c) => [c.id, c.name])), [budget.categories]);
  const payerName = useMemo(() => new Map(budget.travelers.map((t) => [t.id, t.name])), [budget.travelers]);

  if (cards)
    return (
      <>
        {canEdit && <p className="mt-3 text-xs text-fg-muted lg:hidden">Swipe left to delete · tap to edit</p>}
        <ExpenseCards budget={budget} expenses={expenses} onEdit={onEdit} onRemove={onRemove} />
      </>
    );

  if (look === "days" || look === "tape" || look === "line" || look === "ledger")
    return <ExpenseVariant variant={look} budget={budget} expenses={expenses} onEdit={onEdit} onRemove={onRemove} />;

  // Group by day, newest first (expenses are already sorted).
  const groups: { date: string; items: Expense[]; total: number }[] = [];
  for (const e of expenses) {
    const g = groups.at(-1);
    if (g && g.date === e.spent_on) {
      g.items.push(e);
      g.total += homeAmount(e, trip);
    } else groups.push({ date: e.spent_on, items: [e], total: homeAmount(e, trip) });
  }

  return (
    <>
      <div className="mt-2 lg:hidden">
        <p className="mb-1 text-xs text-fg-muted">Swipe left to delete · tap to edit</p>
        {groups.map((g) => (
          <section key={g.date} aria-label={formatDay(g.date, "EEEE d MMMM")}>
            <h3 className="sticky top-0 z-10 flex justify-between bg-surface py-2 text-xs font-bold tracking-wide text-fg-muted uppercase">
              <span>{formatDay(g.date)}</span>
              <span className="tabular-nums">{formatMoney(g.total, trip.home_currency)}</span>
            </h3>
            <ul className="space-y-1">
              {g.items.map((e) => {
                const foreign = e.currency !== trip.home_currency;
                const sub = [
                  e.category_id ? catName.get(e.category_id) : null,
                  e.paid_by && payerName.has(e.paid_by) ? `paid by ${payerName.get(e.paid_by)}` : "payer not set",
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <SwipeRow
                    key={e.id}
                    label={`${e.description}, ${formatMoney(e.amount, e.currency)}. Edit`}
                    onOpen={() => onEdit(e)}
                    onSwipeDelete={() => onRemove(e)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="truncate">{e.description}</span>
                        {isPlannedExpense(e) && <StatusBadge status="Planned" className="shrink-0" />}
                      </span>
                      <span className="block truncate text-sm text-fg-muted">{sub}</span>
                    </span>
                    <span className="shrink-0 text-right tabular-nums">
                      <span className="block font-semibold">{formatMoney(e.amount, e.currency)}</span>
                      {foreign && (
                        <span className="block text-xs text-fg-muted">
                          ≈ {formatMoney(homeAmount(e, trip), trip.home_currency)}
                        </span>
                      )}
                    </span>
                  </SwipeRow>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-2 hidden lg:block">
        <table className="w-full text-[15px]">
          <thead>
            <tr className="border-b border-border text-left font-mono text-xs tracking-[0.1em] text-fg-muted uppercase">
              <th scope="col" className="px-3 py-2 font-bold">
                Date
              </th>
              <th scope="col" className="px-3 py-2 font-bold">
                Description
              </th>
              <th scope="col" className="px-3 py-2 font-bold whitespace-nowrap">
                Paid by
              </th>
              <th scope="col" className="px-3 py-2 text-right font-bold">
                {trip.home_currency}
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => {
              const foreign = e.currency !== trip.home_currency;
              return (
                <tr
                  key={e.id}
                  // The whole row opens the edit sheet (the description is still the keyboard and screen reader control).
                  onClick={canEdit ? (ev) => !(ev.target as HTMLElement).closest("button, a") && onEdit(e) : undefined}
                  className={cn("border-b border-border last:border-b-0", canEdit && "cursor-pointer hover:bg-surface-2")}
                >
                  <td className="px-3 py-3 whitespace-nowrap text-fg-muted">{formatDay(e.spent_on)}</td>
                  <td className="px-3 py-3 font-semibold">
                    <RowEdit label={`${e.description}, ${formatMoney(e.amount, e.currency)}. Edit`} onClick={() => onEdit(e)}>
                      {e.description}
                    </RowEdit>
                    {isPlannedExpense(e) && <StatusBadge status="Planned" className="ml-2" />}
                    {/* The category sits under the name, so the name gets the width a separate column used to take. */}
                    <span className="block text-[13px] font-normal text-fg-muted">
                      {(e.category_id && catName.get(e.category_id)) || "No category"}
                    </span>
                  </td>
                  <td className="px-3 py-3">{(e.paid_by && payerName.get(e.paid_by)) || "–"}</td>
                  <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums">
                    <span className="font-semibold">{formatMoney(homeAmount(e, trip), trip.home_currency)}</span>
                    {foreign && <span className="block text-xs text-fg-muted">{formatMoney(e.amount, e.currency)}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** A button for people who can edit; plain text for viewers. */
function RowEdit({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  const canEdit = useCanEdit();
  return canEdit ? (
    <button type="button" aria-label={label} onClick={onClick} className="min-h-11 text-left hover:underline">
      {children}
    </button>
  ) : (
    <>{children}</>
  );
}
