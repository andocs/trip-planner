"use client";

import { SpendSwitcher, type SpendParts, type SpendView } from "@/components/looks/spend/page-layout";

/** The other Spend layouts: Three Columns, Stacked, Settle First and Tabs. The header stays a direct child (sticky). */
export function SpendLayoutVariant({
  layout,
  view,
  setView,
  header,
  slot,
  tabsFirst,
}: SpendParts & {
  layout: "threecol" | "stacked" | "settlefirst" | "tabs";
  view: SpendView;
  setView: (v: SpendView) => void;
}) {
  const money = (
    <div className="min-w-0 space-y-4">
      {slot("balance", "empty:hidden")}
      {slot("settle", "empty:hidden")}
    </div>
  );

  if (layout === "threecol")
    return (
      <div className="space-y-4">
        {header}
        {slot("tiles")}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] xl:items-start [&>*]:min-w-0">
          {slot("expenses")}
          {slot("categories")}
          {money}
        </div>
      </div>
    );

  if (layout === "stacked")
    return (
      <div className="space-y-4">
        {header}
        {slot("tiles")}
        {slot("expenses")}
        {slot("categories")}
        {slot("balance")}
        {slot("settle")}
      </div>
    );

  if (layout === "settlefirst")
    return (
      <div className="space-y-4">
        {header}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start [&>*]:min-w-0">
          {slot("balance")}
          {slot("settle")}
        </div>
        {slot("tiles")}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start [&>*]:min-w-0">
          {slot("expenses")}
          {slot("categories")}
        </div>
      </div>
    );

  const tabs = <SpendSwitcher view={view} setView={setView} className="flex w-full lg:w-max" />;
  return (
    <div className="space-y-4">
      {header}
      {tabsFirst && tabs}
      {slot("tiles")}
      {!tabsFirst && tabs}
      {/* The cards of the other tabs are hidden, not unmounted: the log keeps its filters when you come back to it. */}
      {slot("expenses", "min-w-0")}
      {slot("categories", "min-w-0")}
      {slot("balance", "min-w-0")}
      {slot("settle", "min-w-0")}
    </div>
  );
}
