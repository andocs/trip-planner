"use client";

import dynamic from "next/dynamic";
import { ArrangeKebab } from "@/components/arrange/arrange";
import { useLook } from "@/components/look";
import { SpendBanner } from "@/components/looks/spend/banner";
import { PageAdd } from "@/components/ui/page-add";
import type { Budget } from "@/lib/queries/budget";

const SpendHeaderVariant = dynamic(() =>
  import("@/components/looks/spend/header-variants").then((m) => m.SpendHeaderVariant),
);

/** The Spend page's title area, in whichever look is picked. */
export function SpendHeader({ budget, onAdd }: { budget: Budget; onAdd: () => void }) {
  const look = useLook("spend");
  if (look.header === "count" || look.header === "sticky" || look.header === "split" || look.header === "fab")
    return <SpendHeaderVariant variant={look.header} budget={budget} onAdd={onAdd} />;
  return look.header === "banner" ? (
    <SpendBanner budget={budget} onAdd={onAdd} />
  ) : (
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">Spend</h1>
      <div className="flex items-center gap-3">
        {budget.expenses.length > 0 && <PageAdd label="Add expense" onClick={onAdd} />}
        <ArrangeKebab />
      </div>
    </div>
  );
}
