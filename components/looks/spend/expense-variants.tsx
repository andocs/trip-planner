"use client";

import type { ReactNode } from "react";
import { seriesColor } from "@/components/home/chart-data";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-chip";
import { SwipeRow } from "@/components/ui/swipe-row";
import { homeAmount, isPlannedExpense } from "@/lib/calc";
import { formatDay, formatMoney } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";

type Expense = Row<"expenses">;

/** By Day, Receipt Tape, Timeline and Ledger. Every row taps to edit and swipes to delete, like today's. */
export function ExpenseVariant({
  variant,
  budget,
  expenses,
  onEdit,
  onRemove,
}: {
  variant: "days" | "tape" | "line" | "ledger";
  budget: Budget;
  expenses: Expense[];
  onEdit: (e: Expense) => void;
  onRemove: (e: Expense) => void;
}) {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const home = trip.home_currency;
  const plain = (n: number) => formatMoney(n, home).split(" ").slice(1).join(" ");

  const info = (e: Expense) => {
    const c = budget.categories.findIndex((x) => x.id === e.category_id);
    const t = budget.travelers.findIndex((x) => x.id === e.paid_by);
    return {
      category: budget.categories[c]?.name ?? "No category",
      color: c >= 0 ? seriesColor(c) : "var(--muted)",
      payer: budget.travelers[t]?.name,
      payerIndex: t,
      paidBy: t >= 0 ? `paid by ${budget.travelers[t].name}` : "payer not set",
    };
  };
  const dot = (color: string) => (
    <span className="inline-block size-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
  );
  const planned = (e: Expense) => isPlannedExpense(e) && <StatusBadge status="Planned" className="ml-1.5" />;
  const amount = (e: Expense) => (
    <span className="shrink-0 text-right font-mono text-sm font-bold tabular-nums">
      {formatMoney(homeAmount(e, trip), home)}
      {e.currency !== home && (
        <span className="block text-xs font-medium text-fg-muted">{formatMoney(e.amount, e.currency)}</span>
      )}
    </span>
  );
  const row = (e: Expense, children: ReactNode) => (
    <SwipeRow
      key={e.id}
      className="sp-row"
      label={`${e.description}, ${formatMoney(e.amount, e.currency)}. Edit`}
      onOpen={() => onEdit(e)}
      onSwipeDelete={() => onRemove(e)}
    >
      {children}
    </SwipeRow>
  );
  const hint = canEdit && <p className="mt-3 text-xs text-fg-muted lg:hidden">Swipe left to delete · tap to edit</p>;

  if (variant === "days") {
    const days: { date: string; items: Expense[]; total: number }[] = [];
    for (const e of expenses) {
      const day = days.at(-1);
      if (day && day.date === e.spent_on) {
        day.items.push(e);
        day.total += homeAmount(e, trip);
      } else days.push({ date: e.spent_on, items: [e], total: homeAmount(e, trip) });
    }
    return (
      <>
        {hint}
        <div className="mt-3 space-y-4">
          {days.map((d) => (
            <section key={d.date} aria-label={formatDay(d.date, "EEEE d MMMM")}>
              <h3 className="mb-1 flex flex-wrap justify-between gap-2 font-display text-sm font-extrabold text-fg-muted">
                <span>{formatDay(d.date)}</span>
                <span className="font-mono text-fg tabular-nums">{formatMoney(d.total, home)}</span>
              </h3>
              <ul className="sp-zebra">
                {d.items.map((e) => {
                  const i = info(e);
                  return row(
                    e,
                    <>
                      {dot(i.color)}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold break-words">
                          {e.description}
                          {planned(e)}
                        </span>
                        <span className="sr-only">
                          {i.category}, {i.paidBy}
                        </span>
                      </span>
                      {i.payer && <Avatar name={i.payer} index={i.payerIndex} className="size-7 text-[11px]" />}
                      {amount(e)}
                    </>,
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </>
    );
  }

  if (variant === "tape")
    return (
      <>
        {hint}
        <div className="sp-paper mt-3">
          <p className="text-center text-base font-extrabold tracking-[0.3em]">EXPENSES</p>
          <p className="mb-2 text-center text-xs text-fg-muted uppercase">
            {trip.name} · {home}
          </p>
          <ul>
            {expenses.map((e) =>
              row(
                e,
                <>
                  <span className="min-w-0 max-w-[70%] text-xs break-words uppercase">
                    {formatDay(e.spent_on, "d MMM")} {e.description}
                    <span className="sr-only">, {info(e).paidBy}</span>
                    {planned(e)}
                  </span>
                  <span className="sp-leader" aria-hidden />
                  <span className="shrink-0 text-xs font-bold tabular-nums">{plain(homeAmount(e, trip))}</span>
                </>,
              ),
            )}
          </ul>
          <p className="sp-tear flex items-baseline gap-1.5 text-base font-extrabold">
            <span>TOTAL</span>
            <span className="sp-leader" aria-hidden />
            <span className="tabular-nums">{plain(expenses.reduce((s, e) => s + homeAmount(e, trip), 0))}</span>
          </p>
        </div>
      </>
    );

  if (variant === "line")
    return (
      <>
        {hint}
        <ul className="sp-line mt-3">
          {expenses.map((e) => {
            const i = info(e);
            return row(
              e,
              <>
                <span className="sp-rail" aria-hidden>
                  {dot(i.color)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[11px] font-bold text-fg-muted uppercase">
                    {formatDay(e.spent_on)}
                  </span>
                  <span className="block text-sm font-bold break-words">
                    {e.description}
                    {planned(e)}
                  </span>
                  <span className="block text-xs text-fg-muted">
                    {i.category} · {i.paidBy}
                  </span>
                </span>
                {amount(e)}
              </>,
            );
          })}
        </ul>
      </>
    );

  const columns =
    "grid w-full min-w-0 flex-1 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-2 lg:grid-cols-[3.5rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]";
  return (
    <>
      {hint}
      <div className="mt-3 font-mono text-xs">
        <div className={`${columns} hidden px-1 pb-1 font-bold tracking-widest text-fg-muted uppercase lg:grid`} aria-hidden>
          <span>Date</span>
          <span>Description</span>
          <span>Category</span>
          <span>By</span>
          <span className="text-right">{home}</span>
        </div>
        <ul className="sp-zebra sp-ledger">
          {expenses.map((e) => {
            const i = info(e);
            return row(
              e,
              <span className={columns}>
                <span className="text-fg-muted">{formatDay(e.spent_on, "d MMM")}</span>
                <span className="min-w-0 break-words">
                  <span className="mr-1.5 lg:hidden">{dot(i.color)}</span>
                  {e.description}
                  {planned(e)}
                  <span className="block text-fg-muted lg:hidden">
                    {i.category} · {i.payer ?? "payer not set"}
                  </span>
                </span>
                <span className="hidden min-w-0 items-center gap-1.5 break-words lg:flex">
                  {dot(i.color)}
                  {i.category}
                </span>
                <span className="hidden min-w-0 break-words lg:block">{i.payer ?? "–"}</span>
                <span className="text-right font-extrabold tabular-nums">
                  {plain(homeAmount(e, trip))}
                  {e.currency !== home && (
                    <span className="block font-medium text-fg-muted">{formatMoney(e.amount, e.currency)}</span>
                  )}
                </span>
              </span>,
            );
          })}
        </ul>
      </div>
    </>
  );
}
