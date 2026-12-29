"use client";

import { ArrangeProvider, Board } from "@/components/arrange/arrange";
import { useState } from "react";
import { useLook } from "@/components/look";
import { SpendHeader } from "@/components/looks/spend/header";
import { SpendPageLayout, SpendSwitcher, type SpendView } from "@/components/looks/spend/page-layout";
import { BudgetTiles, CategorySummary } from "@/components/spend/category-summary";
import { ExpenseLog } from "@/components/spend/expense-log";
import dynamic from "next/dynamic";
import { OwesSummary } from "@/components/spend/owes-summary";
import { SettleUp } from "@/components/spend/settle-up";
import { PageSkeleton } from "@/components/trip-gate";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { Fab } from "@/components/ui/fab";
import { useBudget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";
import { useSheet } from "@/lib/use-sheet";

const ExpenseSheet = dynamic(() => import("@/components/spend/expense-sheet").then((m) => m.ExpenseSheet), {
  ssr: false,
});

function Spend() {
  const budget = useBudget();
  const sheet = useSheet<Row<"expenses">>();
  const [view, setView] = useState<SpendView>("log");
  const layout = useLook("spend").layout;

  if (budget.isPending) return <PageSkeleton />;

  // Only these layouts show one panel at a time on a phone.
  const phoneTabs = layout !== "threecol" && layout !== "stacked" && layout !== "settlefirst";
  const hidden = (v: SpendView) => phoneTabs && view !== v;

  const header = <SpendHeader budget={budget} onAdd={sheet.openAdd} />;
  const tiles = <BudgetTiles budget={budget} />;
  const log = <ExpenseLog budget={budget} onEdit={sheet.openEdit} onAdd={sheet.openAdd} />;
  const categories = <CategorySummary budget={budget} />;
  const balance = <OwesSummary settlement={budget.settlement} />;
  const settle = <SettleUp settlement={budget.settlement} />;

  return (
    <>
      <Board
        name="spend"
        columns="lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        top={
          <>
            {header}
            {phoneTabs && <SpendSwitcher view={view} setView={setView} className="flex w-full lg:hidden" />}
          </>
        }
        cards={[
          { id: "tiles", label: "Budget tiles", zone: 0, node: tiles },
          { id: "expenses", label: "Expenses", zone: 1, phoneHidden: hidden("log"), node: log },
          { id: "categories", label: "Categories", zone: 2, phoneHidden: hidden("categories"), node: categories },
          { id: "balance", label: "Your balance", zone: 2, phoneHidden: hidden("settle"), node: balance },
          { id: "settle", label: "Settle up", zone: 2, phoneHidden: hidden("settle"), node: settle },
        ]}
      >
        <SpendPageLayout
          view={view}
          setView={setView}
          header={header}
          tiles={tiles}
          log={log}
          categories={categories}
          balance={balance}
          settle={settle}
        />
      </Board>
      {budget.expenses.length > 0 && <Fab label="Add expense" className="lg:hidden" onClick={sheet.openAdd} />}
      {sheet.mounted && <ExpenseSheet sheet={sheet} categories={budget.categories} travelers={budget.travelers} />}
    </>
  );
}

export function SpendScreen() {
  return (
    <>
      <ViewOnlyBanner />
      <ArrangeProvider>
        <Spend />
      </ArrangeProvider>
    </>
  );
}
