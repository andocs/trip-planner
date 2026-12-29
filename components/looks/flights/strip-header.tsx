import { ArrangeKebab } from "@/components/arrange/arrange";
import { Plane } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { formatDay } from "@/lib/format";

/** "Summary Strip" header: the route, the count, the fares and the dates. The headings stay for screen readers. */
export function StripHeader({
  chain,
  first,
  last,
  count,
  fares,
  add,
}: {
  chain: string[];
  first: string;
  last: string;
  count: number;
  fares: string;
  add: ReactNode;
}) {
  const day = (d: string) => formatDay(d, "MMM d");
  const meta = "flex flex-col";
  const label = "font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase";
  const value = "font-display text-base font-extrabold";
  return (
    <div className="lk-fstrip relative lg:pr-16! flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[calc(26px*var(--rs,1))] bg-surface px-[22px] py-[18px] shadow-card">
      <h2 className="sr-only">Flights</h2>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-10 lg:pr-0 font-display text-[22px] leading-none font-extrabold tracking-tight lg:text-[30px]">
        {chain.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                <Plane className="size-4 shrink-0 text-teal" aria-hidden />
                <span className="sr-only">to</span>
              </>
            )}
            <span>{c}</span>
          </Fragment>
        ))}
      </p>
      <div className="flex flex-1 flex-wrap gap-x-6 gap-y-2">
        <p className={meta}>
          <span className={label}>Flights</span> <b className={value}>{count}</b>
        </p>
        <p className={meta}>
          <span className={label}>Fares</span> <b className={value}>{fares}</b>
        </p>
        {first && (
          <p className={meta}>
            <span className={label}>Dates</span> <b className={value}>{first === last ? day(first) : `${day(first)} – ${day(last)}`}</b>
          </p>
        )}
      </div>
      {add}
      <ArrangeKebab className="absolute top-3 right-3 lg:top-1/2 lg:-translate-y-1/2" />
    </div>
  );
}
