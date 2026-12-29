"use client";

import { use, type ReactNode } from "react";
import { ArrangeKebab } from "@/components/arrange/arrange";
import { PreviewContext } from "@/components/looks/preview-context";

/** "Title + Count", "Slim Sticky", "Total Split" and "Floating Add". The page's own h1 stays for screen readers. */
export function StaysHeader({
  look,
  count,
  line,
  total,
  add,
}: {
  look: "count" | "sticky" | "split" | "fab";
  count: number;
  line: string;
  total: string;
  add: ReactNode;
}) {
  const preview = use(PreviewContext);
  const title = (size: string) => (
    <p className={`font-display leading-none font-extrabold tracking-tight ${size}`} aria-hidden>
      Stays
    </p>
  );

  if (look === "count")
    return (
      <div className="lk-sheader flex flex-wrap items-center gap-3.5">
        {title("text-[40px]")}
        <span className="grid h-9 min-w-9 place-items-center rounded-full bg-board px-2.5 font-mono text-base font-extrabold text-board-digit">
          {count}
          <span className="sr-only"> {count === 1 ? "stay" : "stays"}</span>
        </span>
        <div className="ml-auto flex items-center gap-2">
          {add}
          <ArrangeKebab />
        </div>
      </div>
    );

  if (look === "sticky")
    return (
      <div className="lk-sheader sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[calc(20px*var(--rs,1))] bg-surface px-4 py-2.5 shadow-float">
        {title("text-2xl")}
        <span className="text-[13px] text-fg-muted">{line}</span>
        <b className="ml-auto font-mono text-sm whitespace-nowrap">
          <span className="sr-only">Total stays </span>
          {total}
        </b>
        <div className="flex items-center gap-2">
          {add}
          <ArrangeKebab />
        </div>
      </div>
    );

  if (look === "split")
    return (
      <div className="lk-sheader flex flex-wrap items-center gap-x-6 gap-y-3">
        {title("text-[40px]")}
        <p className="ml-auto text-right">
          <span className="block font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase">Total stays</span>
          <b className="font-display text-2xl font-extrabold whitespace-nowrap">{total}</b>
        </p>
        <div className="flex items-center gap-2">
          {add}
          <ArrangeKebab />
        </div>
      </div>
    );

  return (
    <div className="lk-sheader flex items-center gap-3">
      {title("text-[40px]")}
      <ArrangeKebab />
      {/* In a Settings preview the button stays in the row: a fixed one would float over the chooser. */}
      <div
        className={
          preview
            ? "ml-auto"
            : "fixed right-4 bottom-[calc(var(--tabbar-h)+1rem)] z-30 empty:hidden lg:right-7 lg:bottom-7 [&>button]:min-h-14 [&>button]:rounded-full [&>button]:px-6"
        }
      >
        {add}
      </div>
    </div>
  );
}
