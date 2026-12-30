"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { Slot } from "@/components/arrange/arrange";
import { useLook } from "@/components/look";
import { Segmented } from "@/components/ui/segmented";

const SpendLayoutVariant = dynamic(() => import("@/components/looks/spend/layouts").then((m) => m.SpendLayoutVariant));

export type SpendView = "log" | "categories" | "settle";

export type SpendParts = {
  header: ReactNode;
  /** The cards: tiles, expenses, categories, balance and settle. Each hides itself while its tab isn't open. */
  slot: Slot;
  /** The first card belongs to a tab, so the tabs go above it. */
  tabsFirst: boolean;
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
  const { header, slot, tabsFirst } = parts;
  const tabs = <SpendSwitcher view={view} setView={setView} className="flex w-full lg:hidden" />;
  return (
    <div className="space-y-4">
      {header}
      {tabsFirst && tabs}
      {slot("tiles")}
      {!tabsFirst && tabs}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start [&>*]:min-w-0">
        {slot("expenses", "min-w-0")}
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {slot("categories", "min-w-0")}
          {slot("balance", "min-w-0 empty:hidden")}
          {slot("settle", "min-w-0 empty:hidden")}
        </div>
      </div>
    </div>
  );
}
