"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { useLook } from "@/components/look";
import { SpendHeader } from "@/components/looks/spend/header";
import { SpendPageLayout, type SpendView } from "@/components/looks/spend/page-layout";
import { BudgetTiles, CategorySummary } from "@/components/spend/category-summary";
import { ALL, ExpenseFilters } from "@/components/spend/expense-filters";
import { ExpenseList } from "@/components/spend/expense-list";
import { OwesSummary } from "@/components/spend/owes-summary";
import { SettleUp } from "@/components/spend/settle-up";
import { Card, CardTitle } from "@/components/ui/card";
import type { Settlement } from "@/lib/calc";
import { useBudget, type Budget } from "@/lib/queries/budget";
import { cn } from "@/lib/utils";

const noop = () => {};

function withBudget(Part: ComponentType<{ budget: Budget }>) {
  return function Preview() {
    const budget = useBudget();
    return budget.isPending ? null : <Part budget={budget} />;
  };
}

function Header({ budget }: { budget: Budget }) {
  return <SpendHeader budget={budget} onAdd={noop} />;
}

function Filters({ budget }: { budget: Budget }) {
  const [payer, setPayer] = useState(ALL);
  const [cat, setCat] = useState(ALL);
  return (
    <Card>
      <CardTitle>Expenses</CardTitle>
      <ExpenseFilters
        expenses={budget.expenses}
        travelers={budget.travelers.slice(0, 3)}
        categories={budget.categories}
        payer={payer}
        setPayer={setPayer}
        cat={cat}
        setCat={setCat}
      />
    </Card>
  );
}

function Expenses({ budget }: { budget: Budget }) {
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardTitle>Expenses</CardTitle>
      <ExpenseList budget={budget} expenses={budget.expenses.slice(0, 3)} onEdit={noop} onRemove={noop} />
    </Card>
  );
}

function Categories({ budget }: { budget: Budget }) {
  // Lines with spending first, so the share bar has something to show.
  const lines = [...budget.lines.filter((l) => l.spent > 0), ...budget.lines.filter((l) => l.spent <= 0)];
  return <CategorySummary budget={{ ...budget, lines: lines.slice(0, 3) }} />;
}

/** The whole settlement: the card is one person's side, and their balance is worked out from every payment. */
function Balance({ budget }: { budget: Budget }) {
  return <OwesSummary settlement={budget.settlement} />;
}

/** The first two payments and the people in them. */
function few(settlement: Settlement): Settlement {
  const transfers = settlement.transfers.slice(0, 2);
  const ids = new Set(transfers.flatMap((t) => [t.from.id, t.to.id]));
  const rows = transfers.length
    ? settlement.rows.filter((r) => ids.has(r.traveler.id))
    : settlement.rows.slice(0, 3);
  return { ...settlement, rows, transfers };
}

function Settle({ budget }: { budget: Budget }) {
  return <SettleUp settlement={few(budget.settlement)} />;
}

/** The real parts, cut down to two items each, in the picked layout. */
function Layout({ budget }: { budget: Budget }) {
  const [view, setView] = useState<SpendView>("log");
  const layout = useLook("spend").layout;
  const parts: Record<string, { node: ReactNode; tab?: SpendView }> = {
    tiles: { node: <BudgetTiles budget={budget} /> },
    expenses: {
      tab: "log",
      node: (
        <Card className="min-w-0 overflow-hidden">
          <CardTitle>Expenses</CardTitle>
          <ExpenseList budget={budget} expenses={budget.expenses.slice(0, 2)} onEdit={noop} onRemove={noop} />
        </Card>
      ),
    },
    categories: { tab: "categories", node: <CategorySummary budget={{ ...budget, lines: budget.lines.slice(0, 2) }} /> },
    balance: { tab: "settle", node: <OwesSummary settlement={budget.settlement} /> },
    settle: { tab: "settle", node: <SettleUp settlement={few(budget.settlement)} /> },
  };
  const closed = layout === "tabs" ? "hidden" : layout === "current" ? "max-lg:hidden" : undefined;
  return (
    <SpendPageLayout
      view={view}
      setView={setView}
      header={null}
      tabsFirst={false}
      slot={(id, className) => (
        <div key={id} className={cn(className, parts[id].tab && parts[id].tab !== view && closed)}>
          {parts[id].node}
        </div>
      )}
    />
  );
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("spend"). */
export const previews: Record<string, ComponentType> = {
  layout: withBudget(Layout),
  header: withBudget(Header),
  budget: withBudget(BudgetTiles),
  filters: withBudget(Filters),
  expenses: withBudget(Expenses),
  categories: withBudget(Categories),
  balance: withBudget(Balance),
  settle: withBudget(Settle),
};
