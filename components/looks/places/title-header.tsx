import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The Text Tabs, Segmented Pill, Centered and Sticky headers. */
export function TitleHeader({ look, summary, action, tabs }: { look: string; summary: string; action: ReactNode; tabs: ReactNode }) {
  if (look === "centered")
    return (
      <div className="relative grid justify-items-center gap-3 pt-2.5 text-center">
        <h1 className="font-display text-[34px] leading-none font-extrabold tracking-tight lg:text-[44px]">Places</h1>
        <p className="text-sm text-fg-muted">{summary}</p>
        {tabs}
        <div className="absolute top-0 right-0">{action}</div>
      </div>
    );
  return (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3", look === "sticky" && "pl-head-sticky")}>
      <h1 className="text-2xl font-bold">Places</h1>
      {tabs}
      <div className="ml-auto">{action}</div>
    </div>
  );
}
