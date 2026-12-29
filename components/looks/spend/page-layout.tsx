"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useLook } from "@/components/look";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

const SpendLayoutVariant = dynamic(() => import("@/components/looks/spend/layouts").then((m) => m.SpendLayoutVariant));

export type SpendView = "log" | "categories" | "settle";

export type SpendParts = {
  header: ReactNode;
  tiles: ReactNode;
  log: ReactNode;
  categories: ReactNode;
  balance: ReactNode;
  settle: ReactNode;
};

export function SpendSwitcher({
  view,
  setView,
  className,
}: {
  view: SpendView;
  setView: (v: SpendView) => void;
  className?: string;
}) {
  return (
    <Segmented<SpendView>
      label="Spend view"
      value={view}
      onChange={setView}
      className={className}
      options={[
        { value: "log", label: "Expenses" },
        { value: "categories", label: "Categories" },
        { value: "settle", label: "Settle up" },
      ]}
    />
  );
}

/** Where the Spend page's parts sit, in whichever layout is picked. */
export function SpendPageLayout({
  view,
  setView,
  ...parts
}: SpendParts & { view: SpendView; setView: (v: SpendView) => void }) {
  const layout = useLook("spend").layout;
  if (layout === "threecol" || layout === "stacked" || layout === "settlefirst" || layout === "tabs")
    return <SpendLayoutVariant layout={layout} view={view} setView={setView} {...parts} />;

  // On phones one panel shows at a time; from lg up, the log sits beside categories + settle-up.
  const panel = (v: SpendView) => cn(view === v ? "block" : "hidden", "lg:block");
  return (
    <div className="space-y-4">
      {parts.header}
      {parts.tiles}
      <SpendSwitcher view={view} setView={setView} className="flex w-full lg:hidden" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start [&>*]:min-w-0">
        <div className={panel("log")}>{parts.log}</div>
        <div className="space-y-4">
          <div className={panel("categories")}>{parts.categories}</div>
          <div className={panel("settle")}>
            <div className="space-y-4">
              {parts.balance}
              {parts.settle}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
