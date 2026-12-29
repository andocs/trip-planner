"use client";

import { EmptyText } from "@/components/view-only-banner";
import { Receipt } from "lucide-react";
import { useMemo, useState } from "react";
import { ALL, ExpenseFilters, NONE } from "@/components/spend/expense-filters";
import { ExpenseList } from "@/components/spend/expense-list";
import { EditOnly, useTrip } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { homeAmount } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import { useDeleteRow, type Row } from "@/lib/queries/table";

type Expense = Row<"expenses">;

export function ExpenseLog({
  budget,
  onEdit,
  onAdd,
}: {
  budget: Budget;
  onEdit: (e: Expense) => void;
  onAdd: () => void;
}) {
  const trip = useTrip();
  const remove = useDeleteRow("expenses", "expense");
  const [cat, setCat] = useState(ALL);
  const [payer, setPayer] = useState(ALL);

  const catName = useMemo(() => new Map(budget.categories.map((c) => [c.id, c.name])), [budget.categories]);
  const payerName = useMemo(() => new Map(budget.travelers.map((t) => [t.id, t.name])), [budget.travelers]);

  const filtered = budget.expenses.filter(
    (e) =>
      (cat === ALL || (cat === NONE ? !e.category_id || !catName.has(e.category_id) : e.category_id === cat)) &&
      (payer === ALL || (payer === NONE ? !e.paid_by || !payerName.has(e.paid_by) : e.paid_by === payer)),
  );
  const filteredTotal = filtered.reduce((s, e) => s + homeAmount(e, trip), 0);
  const isFiltered = cat !== ALL || payer !== ALL;

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle>Expenses</CardTitle>
        <span className="text-sm text-fg-muted tabular-nums">
          {filtered.length} · {formatMoney(filteredTotal, trip.home_currency)}
        </span>
      </div>

      {budget.expenses.length > 0 && (
        <ExpenseFilters
          expenses={budget.expenses}
          travelers={budget.travelers}
          categories={budget.categories}
          payer={payer}
          setPayer={setPayer}
          cat={cat}
          setCat={setCat}
        />
      )}

      {budget.expenses.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <Receipt className="size-10 text-muted" aria-hidden />
          <p className="mt-3 font-semibold">No expenses yet</p>
          <p className="mt-1 text-sm text-fg-muted">
            <EmptyText>Log what you spend and it&rsquo;s split for you.</EmptyText>
          </p>
          <EditOnly>
            <Button className="mt-4" onClick={onAdd}>
              Add the first expense
            </Button>
          </EditOnly>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-6 text-center text-sm text-fg-muted">
          Nothing matches these filters.{" "}
          {isFiltered && (
            <button
              type="button"
              className="font-semibold text-teal underline"
              onClick={() => {
                setCat(ALL);
                setPayer(ALL);
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ExpenseList budget={budget} expenses={filtered} onEdit={onEdit} onRemove={(e) => remove(e, `“${e.description}”`)} />
      )}
    </Card>
  );
}
