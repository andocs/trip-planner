"use client";

import { Fragment, type ReactNode } from "react";
import { ArrangeKebab } from "@/components/arrange/arrange";
import { formatDay } from "@/lib/format";

type Props = {
  variant: string;
  chain: string[];
  first: string;
  last: string;
  count: number;
  fares: string;
  add: ReactNode;
};

const label = "block font-mono text-[11px] font-bold tracking-[0.14em] uppercase";

/** "MNL → HAN → MNL", read out as "MNL to HAN to MNL". */
function Chain({ chain }: { chain: string[] }) {
  return chain.map((c, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          <span aria-hidden> → </span>
          <span className="sr-only"> to </span>
        </>
      )}
      {c}
    </Fragment>
  ));
}

/** The "Gradient Banner", "Totals Tiles", "Quiet Line" and "Sticky" headers. Each carries Add and the arrange menu. */
export default function MoreHeader({ variant, chain, first, last, count, fares, add }: Props) {
  const day = (d: string) => formatDay(d, "MMM d");
  const dates = first ? (first === last ? day(first) : `${day(first)} – ${day(last)}`) : "";
  const counted = `${count} ${count === 1 ? "flight" : "flights"}`;
  const actions = (
    <div className="ml-auto flex items-center gap-2">
      {add}
      {/* its own surface, so the menu button keeps its contrast on any header */}
      <span className="rounded-full bg-surface text-fg empty:hidden">
        <ArrangeKebab />
      </span>
    </div>
  );

  if (variant === "banner")
    return (
      <div className="lk-fhead lk-fbanner flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[calc(30px*var(--rs,1))] px-[22px] py-6 text-hero-fg lg:px-[30px] lg:py-7">
        <div className="min-w-0">
          <h2 className="font-display text-[32px] leading-none font-extrabold tracking-tight lg:text-[42px]">Flights</h2>
          <p className="mt-2 text-sm break-words">
            <Chain chain={chain} />
            {dates && ` · ${dates}`}
          </p>
        </div>
        <p className="min-w-0 lg:ml-auto lg:text-right">
          <span className={label}>Fares</span>
          <b className="font-display text-[28px] font-extrabold break-words">{fares}</b>
        </p>
        {actions}
      </div>
    );

  if (variant === "tiles") {
    const tile = "min-w-0 rounded-[calc(20px*var(--rs,1))] bg-surface px-[18px] py-3.5 break-words shadow-card";
    const value = "font-display text-[22px] font-extrabold";
    return (
      <div className="lk-fhead grid grid-cols-2 gap-3 lg:grid-cols-[1fr_2fr_2fr_auto]">
        <h2 className="sr-only">Flights</h2>
        <p className={tile}>
          <span className={`${label} text-fg-muted`}>Flights</span> <b className={value}>{count}</b>
        </p>
        <p className={tile}>
          <span className={`${label} text-fg-muted`}>Fares total</span> <b className={value}>{fares}</b>
        </p>
        <p className={`${tile} col-span-2 lg:col-span-1`}>
          <span className={`${label} text-fg-muted`}>Route</span>{" "}
          <b className={value}>
            <Chain chain={chain} />
          </b>
        </p>
        <div className="col-span-2 flex items-center lg:col-span-1">{actions}</div>
      </div>
    );
  }

  const line = (
    <p className="min-w-0 flex-1 basis-32 text-sm break-words text-fg-muted">
      {variant === "line" && `${counted} · ${fares} · `}
      <Chain chain={chain} />
    </p>
  );

  if (variant === "sticky")
    return (
      <div className="lk-fhead lk-fsticky sticky z-30 -mx-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1.5 py-2.5">
        <h2 className="font-display text-[22px] font-extrabold tracking-tight">Flights</h2>
        {line}
        <p className="font-mono text-sm font-bold tabular-nums">{fares}</p>
        {actions}
      </div>
    );

  return (
    <div className="lk-fhead flex flex-wrap items-center gap-x-3.5 gap-y-2">
      <h2 className="font-display text-[26px] font-extrabold tracking-tight">Flights</h2>
      {line}
      {actions}
    </div>
  );
}
