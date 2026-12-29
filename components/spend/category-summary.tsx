"use client";

import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { ShareList } from "@/components/looks/spend/share-list";
import { EditOnly, useCanEdit, useTrip } from "@/components/trip-gate";
import { CategorySheet, MAX_CATEGORIES } from "@/components/settings/categories-section";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Progress } from "@/components/ui/progress";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import type { Row } from "@/lib/queries/table";
import { nextSort, useSheet } from "@/lib/use-sheet";
import { cn } from "@/lib/utils";

const BudgetVariant = dynamic(() =>
  import("@/components/looks/spend/budget-variants").then((m) => m.BudgetVariant),
);
const CategoryVariant = dynamic(() =>
  import("@/components/looks/spend/category-variants").then((m) => m.CategoryVariant),
);

export function BudgetTiles({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const cur = trip.home_currency;
  const look = useLook("spend").budget;
  if (look === "ring" || look === "stack" || look === "big" || look === "board" || look === "dials")
    return <BudgetVariant variant={look} budget={budget} />;
  return (
    <Card className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 [&>*]:min-w-0">
        <Stat label="Budget" amount={budget.budget} currency={cur} />
        <Stat label="Planned" amount={budget.planned} currency={cur} className="text-teal" />
        <Stat label="Spent" amount={budget.spent} currency={cur} className="text-accent-text" />
        <Stat
          label={budget.left < 0 ? "Over" : "Left"}
          amount={Math.abs(budget.left)}
          currency={cur}
          className={budget.left < 0 ? "text-danger" : undefined}
        />
      </div>
      <Progress value={budget.plannedPercent} tone="teal" label="Budget planned" className="h-1.5" />
      <p className="text-sm text-fg-muted">
        {budget.budget > 0
          ? `Planned ${formatMoney(budget.planned, cur)}. ${
              budget.unplanned >= 0
                ? `${formatMoney(budget.unplanned, cur)} still to plan.`
                : `${formatMoney(-budget.unplanned, cur)} over budget.`
            }`
          : "Set a total budget in Settings."}
      </p>
      {/* With no budget the line above already says so; a second bar and the same sentence again add nothing. */}
      {budget.budget > 0 && (
        <>
          <Progress value={budget.percent} tone="coral" label="Budget used" className="h-2" />
          <p className="text-sm text-fg-muted">{formatPercent(budget.percent)} of budget used.</p>
        </>
      )}
    </Card>
  );
}

/** A soft tile: currency code on its own line so large amounts fit three-across on a 390px phone. */
function Stat({
  label,
  amount,
  currency,
  className,
}: {
  label: string;
  amount: number;
  currency: string;
  className?: string;
}) {
  const [code] = formatMoney(amount, currency).split(" ");
  return (
    <div className="rounded-2xl bg-surface-2 px-3.5 py-3">
      <p className="text-xs font-bold text-fg-muted">{label}</p>
      <p className={cn("mt-0.5 font-extrabold tabular-nums", className)}>
        <span className="block text-xs font-bold text-fg-muted">{code}</span>
        <span className="block text-[17px] break-all">
          <AnimatedNumber value={amount} format={(n) => formatMoney(n, currency).split(" ").slice(1).join(" ")} />
        </span>
      </p>
    </div>
  );
}

export function CategorySummary({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const sheet = useSheet<Row<"categories">>();
  const cur = trip.home_currency;
  const look = useLook("spend").categories;
  const share = look === "share";
  const variant = look === "rings" || look === "tiles" || look === "table" || look === "compact" ? look : null;

  return (
    <Card>
      <div className="flex items-center justify-between">
        <CardTitle>Categories</CardTitle>
        {budget.categories.length < MAX_CATEGORIES && (
          <EditOnly>
            <Button variant="ghost" size="sm" onClick={sheet.openAdd}>
              Add
            </Button>
          </EditOnly>
        )}
      </div>
      {share ? (
        <ShareList budget={budget} onEdit={sheet.openEdit} />
      ) : variant ? (
        <CategoryVariant variant={variant} budget={budget} onEdit={sheet.openEdit} />
      ) : (
      <ul className="mt-2 space-y-1">
        {budget.lines.map((l) => {
          const over = l.left !== null && l.left < 0;
          const body = (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate font-semibold">{l.name}</span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(l.spent, cur)}</span>
              </div>
              {l.planned !== null ? (
                <>
                  <Progress value={l.percent ?? 0} tone="budget" label={`${l.name} budget used`} className="my-1.5" />
                  <div className="flex justify-between text-xs text-fg-muted tabular-nums">
                    <span>
                      {formatPercent(l.percent ?? 0)} of {formatMoney(l.planned, cur)}
                    </span>
                    <span className={over ? "font-semibold text-danger" : undefined}>
                      {over ? `${formatMoney(-l.left!, cur)} over` : `${formatMoney(l.left, cur)} left`}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-fg-muted">
                  {l.category ? "No planned amount" : "Expenses without a category"}
                </p>
              )}
            </>
          );
          return (
            <li key={l.id ?? "none"}>
              {l.category && canEdit ? (
                <button
                  type="button"
                  onClick={() => sheet.openEdit(l.category!)}
                  aria-label={`Edit ${l.name}`}
                  className="block w-full rounded-xl px-1 py-2.5 text-left transition-colors hover:bg-surface-2"
                >
                  {body}
                </button>
              ) : (
                <div className="px-1 py-2.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      )}
      {sheet.mounted && <CategorySheet sheet={sheet} sort={nextSort(budget.categories)} />}
    </Card>
  );
}
