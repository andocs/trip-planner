import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The Gradient Banner header: title and totals on a gradient, the Board / Discover tabs sitting on its lower edge. */
export function BannerHeader({ summary, action, tabs }: { summary: string; action: ReactNode; tabs: ReactNode }) {
  return (
    <div className={cn("relative", Boolean(tabs) && "mb-10")}>
      <div className={cn("pl-banner flex items-start justify-between gap-3 rounded-[calc(30px*var(--rs,1))] p-5 lg:p-[30px]", tabs ? "pb-12 lg:pb-[60px]" : "")}>
        <div className="min-w-0">
          <h1 className="font-display text-[32px] leading-none font-extrabold tracking-tight lg:text-[42px]">Places</h1>
          <p className="pl-banner-sub mt-2 text-sm">{summary}</p>
        </div>
        {action}
      </div>
      {tabs && <div className="absolute inset-x-4 -bottom-6 lg:right-auto lg:left-6">{tabs}</div>}
    </div>
  );
}
