"use client";

import { use } from "react";
import { ArrangeKebab } from "@/components/arrange/arrange";
import { PreviewContext } from "@/components/looks/preview-context";
import { useTrip } from "@/components/trip-gate";
import { Fab } from "@/components/ui/fab";
import { PageAdd } from "@/components/ui/page-add";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";

/** Title + Count, Sticky, Spent and Left, and Floating Add headers. */
export function SpendHeaderVariant({
  variant,
  budget,
  onAdd,
}: {
  variant: "count" | "sticky" | "split" | "fab";
  budget: Budget;
  onAdd: () => void;
}) {
  const cur = useTrip().home_currency;
  const preview = use(PreviewContext);
  const count = budget.expenses.length;
  const left = formatMoney(Math.abs(budget.left), cur);
  const title = <h1 className="text-2xl font-bold">Spend</h1>;
  const add = count > 0 && <PageAdd label="Add expense" onClick={onAdd} />;

  if (variant === "count")
    return (
      <div className="flex items-center gap-3">
        {title}
        <span className="grid h-9 min-w-9 place-items-center rounded-full bg-board px-2.5 font-mono font-extrabold text-board-digit tabular-nums">
          {count}
          <span className="sr-only"> {count === 1 ? "expense" : "expenses"}</span>
        </span>
        <div className="ml-auto flex items-center gap-3">
          {add}
          <ArrangeKebab />
        </div>
      </div>
    );

  if (variant === "sticky")
    return (
      <div className="sp-sticky-head">
        {title}
        {budget.budget > 0 && <span className="text-sm text-fg-muted">{formatPercent(budget.percent)} used</span>}
        <span className="ml-auto font-mono text-sm font-bold tabular-nums">
          {budget.budget > 0
            ? `${left} ${budget.left < 0 ? "over" : "left"}`
            : `${formatMoney(budget.spent, cur)} spent`}
        </span>
        {add}
        <ArrangeKebab />
      </div>
    );

  if (variant === "split") {
    const figure = (label: string, value: string) => (
      <p className="min-w-0 lg:text-right">
        <span className="block font-mono text-xs font-bold tracking-widest text-fg-muted uppercase">{label}</span>
        <span className="block font-display text-xl font-extrabold break-words tabular-nums">{value}</span>
      </p>
    );
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="mr-auto">{title}</div>
        <ArrangeKebab className="lg:order-last" />
        <div className="flex w-full flex-wrap gap-x-6 gap-y-2 lg:w-auto">
          {figure("Spent", formatMoney(budget.spent, cur))}
          {budget.budget > 0 && figure(budget.left < 0 ? "Over" : "Left", left)}
        </div>
        {add}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3">
      {title}
      <ArrangeKebab />
      {/* A preview draws the button in place: a floating one would sit over the Settings page. */}
      {count > 0 && (
        <Fab
          label="Add expense"
          className={preview ? "static ml-auto lg:static" : "hidden lg:inline-flex"}
          onClick={onAdd}
        />
      )}
    </div>
  );
}
