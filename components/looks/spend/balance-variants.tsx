"use client";

import { ArrowRight } from "lucide-react";
import { useTrip } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import type { Settlement } from "@/lib/calc";
import { formatMoney } from "@/lib/format";

export type BalancePair = {
  from: Settlement["rows"][number]["traveler"];
  to: Settlement["rows"][number]["traveler"];
  amount: number;
};

/** Avatars Flow, Balance Bar, Receipt and Chip: one line per payment this person is part of. */
export function BalanceVariant({
  variant,
  pairs,
  index,
}: {
  variant: "flow" | "bar" | "rec" | "chip";
  pairs: BalancePair[];
  index: Map<string, number>;
}) {
  const cur = useTrip().home_currency;
  if (pairs.length === 0) return null;
  const money = (n: number) => formatMoney(n, cur);
  const avatar = (p: BalancePair["from"], className: string) => (
    <Avatar name={p.name} index={index.get(p.id)} className={className} />
  );
  const key = (p: BalancePair) => `${p.from.id}-${p.to.id}`;

  if (variant === "rec")
    return (
      <div className="sp-paper">
        <ul className="space-y-1.5 text-xs uppercase">
          {pairs.map((p) => (
            <li key={key(p)} className="flex items-baseline gap-1.5">
              <span className="min-w-0 break-words">
                {p.from.name} owes {p.to.name}
              </span>
              <span className="sp-leader" aria-hidden />
              <span className="shrink-0 font-bold tabular-nums">{money(p.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <ul className="space-y-3">
      {pairs.map((p) =>
        variant === "flow" ? (
          <li key={key(p)} className="flex items-center justify-between gap-2">
            <span className="flex w-20 min-w-0 flex-col items-center gap-1 text-center text-sm font-bold">
              {avatar(p.from, "size-12 text-sm")}
              <span className="w-full break-words">{p.from.name}</span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-center text-center text-xs text-fg-muted">
              <ArrowRight className="size-5" aria-hidden />
              <span className="font-display text-lg font-extrabold break-words text-fg tabular-nums">{money(p.amount)}</span>
              <span>
                <span className="sr-only">{p.from.name} </span>owes <span className="sr-only">{p.to.name}</span>
              </span>
            </span>
            <span className="flex w-20 min-w-0 flex-col items-center gap-1 text-center text-sm font-bold">
              {avatar(p.to, "size-12 text-sm")}
              <span className="w-full break-words">{p.to.name}</span>
            </span>
          </li>
        ) : variant === "bar" ? (
          <li key={key(p)}>
            <div className="flex items-center gap-2 text-sm font-bold" aria-hidden>
              <span className="max-w-[35%] truncate">{p.from.name}</span>
              <span className="h-3.5 min-w-0 flex-1 rounded-full bg-linear-to-r from-teal to-accent-text" />
              <span className="max-w-[35%] truncate">{p.to.name}</span>
            </div>
            <p className="mt-1.5 text-sm text-fg-muted">
              {p.from.name} owes {p.to.name} <b className="text-fg tabular-nums">{money(p.amount)}</b>
            </p>
          </li>
        ) : (
          <li key={key(p)} className="flex min-h-11 items-center gap-2.5 rounded-full bg-surface-2 py-2 pr-4 pl-2">
            {avatar(p.from, "size-8 text-xs")}
            <span className="min-w-0 flex-1 text-sm font-bold break-words">
              {p.from.name} <span aria-hidden>→</span>
              <span className="sr-only">owes</span> {p.to.name}
            </span>
            <span className="shrink-0 font-mono text-sm font-bold tabular-nums">{money(p.amount)}</span>
          </li>
        ),
      )}
    </ul>
  );
}
