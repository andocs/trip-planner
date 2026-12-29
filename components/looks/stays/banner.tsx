import { ArrangeKebab } from "@/components/arrange/arrange";
import type { ReactNode } from "react";

/** "Gradient Banner" page header. The page's own h1 is kept for screen readers and hidden by stays.css. */
export function StaysBanner({ line, total, add }: { line: string; total: string; add: ReactNode }) {
  return (
    <div className="lk-sbanner relative lg:pr-16! flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[calc(30px*var(--rs,1))] px-6 py-6 text-hero-fg lg:px-8 lg:py-7">
      <div>
        <p className="font-display text-[40px] leading-none font-extrabold tracking-tight" aria-hidden>
          Stays
        </p>
        <p className="mt-2 text-sm">{line}</p>
      </div>
      <div className="ml-auto text-right">
        <span className="block font-mono text-[11px] font-bold tracking-[0.14em] uppercase">Total stays</span>
        <b className="font-display text-[28px] font-extrabold whitespace-nowrap">{total}</b>
      </div>
      {add}
      <ArrangeKebab className="absolute top-3 right-3 lg:top-1/2 lg:-translate-y-1/2" />
    </div>
  );
}
