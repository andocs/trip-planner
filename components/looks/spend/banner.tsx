"use client";

import { ArrangeKebab } from "@/components/arrange/arrange";
import { useTrip } from "@/components/trip-gate";
import { PageAdd } from "@/components/ui/page-add";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";

/** Gradient banner header: the title, one summary line, what is left to spend and the add button. */
export function SpendBanner({ budget, onAdd }: { budget: Budget; onAdd: () => void }) {
  const cur = useTrip().home_currency;
  const count = budget.expenses.length;
  return (
    <div className="sp-banner relative lg:pr-16!">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-extrabold tracking-tight lg:text-4xl">Spend</h1>
        <p className="mt-1 text-sm opacity-90">
          {count} {count === 1 ? "expense" : "expenses"} · {formatMoney(budget.spent, cur)} spent
          {budget.budget > 0 && ` · ${formatPercent(budget.percent)} of the budget used`}
        </p>
      </div>
      {budget.budget > 0 && (
        <p className="ml-auto text-right">
          <span className="block font-mono text-xs font-bold tracking-widest uppercase opacity-80">
            {budget.left < 0 ? "Over budget" : "Left to spend"}
          </span>
          <span className="block font-display text-2xl font-extrabold tabular-nums">
            {formatMoney(Math.abs(budget.left), cur)}
          </span>
        </p>
      )}
      {count > 0 && <PageAdd label="Add expense" onClick={onAdd} />}
      <ArrangeKebab className="absolute top-3 right-3 lg:top-1/2 lg:-translate-y-1/2" />
    </div>
  );
}
