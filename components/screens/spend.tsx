"use client";

import { ArrangeProvider, Board } from "@/components/arrange/arrange";
import { useState } from "react";
import { useLook } from "@/components/look";
import { SpendHeader } from "@/components/looks/spend/header";
import { SpendPageLayout, type SpendView } from "@/components/looks/spend/page-layout";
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
  const hidden = (v: SpendView) => (!phoneTabs || view === v ? undefined : layout === "tabs" ? "always" : "phone");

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
        cards={[
          { id: "tiles", label: "Budget tiles", node: tiles },
          { id: "expenses", label: "Expenses", hidden: hidden("log"), node: log },
          { id: "categories", label: "Categories", hidden: hidden("categories"), node: categories },
          { id: "balance", label: "Your balance", hidden: hidden("settle"), node: balance },
          { id: "settle", label: "Settle up", hidden: hidden("settle"), node: settle },
        ]}
      >
        {(slot, cardIn) => (
          <SpendPageLayout view={view} setView={setView} header={header} slot={slot} tabsFirst={cardIn("tiles") !== "tiles"} />
        )}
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
