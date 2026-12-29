"use client";

import { SpendSwitcher, type SpendParts, type SpendView } from "@/components/looks/spend/page-layout";

/** The other Spend layouts: Three Columns, Stacked, Settle First and Tabs. The header stays a direct child (sticky). */
export function SpendLayoutVariant({
  layout,
  view,
  setView,
  header,
  tiles,
  log,
  categories,
  balance,
  settle,
}: SpendParts & {
  layout: "threecol" | "stacked" | "settlefirst" | "tabs";
  view: SpendView;
  setView: (v: SpendView) => void;
}) {
  const money = (
    <div className="min-w-0 space-y-4">
      {balance}
      {settle}
    </div>
  );

  if (layout === "threecol")
    return (
      <div className="space-y-4">
        {header}
        {tiles}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] xl:items-start [&>*]:min-w-0">
          <div>{log}</div>
          <div>{categories}</div>
          {money}
        </div>
      </div>
    );

  if (layout === "stacked")
    return (
      <div className="space-y-4">
        {header}
        {tiles}
        {log}
        {categories}
        {balance}
        {settle}
      </div>
    );

  if (layout === "settlefirst")
    return (
      <div className="space-y-4">
        {header}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start [&>*]:min-w-0">
          <div>{balance}</div>
          <div>{settle}</div>
        </div>
        {tiles}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start [&>*]:min-w-0">
          <div>{log}</div>
          <div>{categories}</div>
        </div>
      </div>
    );

  return (
    <div className="space-y-4">
      {header}
      {tiles}
      <SpendSwitcher view={view} setView={setView} className="flex w-full lg:w-max" />
      {/* Hidden, not unmounted: the log keeps its filters when you come back to it. */}
      <div className={view === "log" ? "min-w-0" : "hidden"}>{log}</div>
      <div className={view === "categories" ? "min-w-0" : "hidden"}>{categories}</div>
      <div className={view === "settle" ? "min-w-0" : "hidden"}>{money}</div>
    </div>
  );
}
