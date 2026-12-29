"use client";

import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { PayHow, TransfersList } from "@/components/spend/settle-up";
import { useTrip } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import type { Settlement } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { parsePayment } from "@/lib/payment";
import { useRows } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

const label = "block font-mono text-xs font-bold tracking-widest uppercase opacity-70";

/** Transfer Pass, Traveler Cards and Receipt. Each keeps the ways to pay, with their copy buttons. */
export function SettleVariant({ variant, settlement }: { variant: "pass" | "cards" | "rec"; settlement: Settlement }) {
  const cur = useTrip().home_currency;
  const travelers = useRows("travelers").data;
  const payments = useMemo(() => new Map((travelers ?? []).map((t) => [t.id, parsePayment(t.payment)])), [travelers]);
  const money = (n: number) => formatMoney(n, cur);
  const transfers = settlement.rows.length < 2 ? [] : settlement.transfers;

  if (variant === "cards")
    return (
      <>
        {settlement.rows.length > 0 && (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(10rem,100%),1fr))] gap-2.5">
            {settlement.rows.map((r, i) => (
              <li key={r.traveler.id} className="min-w-0 rounded-2xl bg-surface-2 p-3">
                <p className="mb-2 flex items-center gap-2 font-bold">
                  <Avatar name={r.traveler.name} index={i} className="size-8 text-xs" />
                  <span className="min-w-0 truncate">{r.traveler.name}</span>
                </p>
                <dl className="space-y-1 text-sm tabular-nums">
                  {(
                    [
                      ["Paid", money(r.paid), ""],
                      ["Owes", money(r.share), ""],
                      [
                        "Balance",
                        `${r.balance > 0 ? "+" : ""}${money(r.balance)}`,
                        r.balance >= 0.5 ? "text-teal" : r.balance <= -0.5 ? "text-danger" : "text-fg-muted",
                      ],
                    ] as const
                  ).map(([term, value, tone]) => (
                    <div key={term} className="flex flex-wrap justify-between gap-x-2">
                      <dt className="text-fg-muted">{term}</dt>
                      <dd className={cn("font-bold", tone)}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        )}
        <TransfersList settlement={settlement} />
      </>
    );

  if (variant === "pass") {
    if (transfers.length === 0) return <TransfersList settlement={settlement} />;
    return (
      <ul className="space-y-3">
        {transfers.map((t) => (
          <li key={`${t.from.id}-${t.to.id}`} className="overflow-hidden rounded-2xl bg-surface-2">
            <div className="bg-board p-4 text-white">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                <p className="min-w-0">
                  <span className={label}>From</span>
                  <span className="block font-display text-2xl font-extrabold break-words uppercase">{t.from.name}</span>
                </p>
                <ArrowRight className="size-5 text-board-digit" aria-hidden />
                <p className="min-w-0 text-right">
                  <span className={label}>To</span>
                  <span className="block font-display text-2xl font-extrabold break-words uppercase">{t.to.name}</span>
                </p>
              </div>
              <p className="sp-stub">
                <span className={label}>Transfer</span>
                <span className="block font-mono text-2xl font-extrabold break-words text-board-digit tabular-nums">
                  {money(t.amount)}
                </span>
              </p>
            </div>
            <div className="px-3 pb-2 empty:hidden">
              <PayHow payment={payments.get(t.to.id) ?? null} to={t.to.name} />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="sp-paper">
      <ul className="space-y-1.5 text-xs uppercase">
        {settlement.rows.map((r) => (
          <li key={r.traveler.id} className="flex items-baseline gap-1.5">
            <span className="min-w-0 break-words">{r.traveler.name} paid</span>
            <span className="sp-leader" aria-hidden />
            <span className="shrink-0 tabular-nums">{money(r.paid)}</span>
          </li>
        ))}
      </ul>
      <div className="sp-tear">
        {transfers.length === 0 ? (
          <TransfersList settlement={settlement} />
        ) : (
          <ul className="space-y-2">
            {transfers.map((t) => (
              <li key={`${t.from.id}-${t.to.id}`}>
                <p className="flex items-baseline gap-1.5 text-sm font-extrabold uppercase">
                  <span className="min-w-0 break-words">
                    {t.from.name} <span aria-hidden>→</span>
                    <span className="sr-only">pays</span> {t.to.name}
                  </span>
                  <span className="sp-leader" aria-hidden />
                  <span className="shrink-0 tabular-nums">{money(t.amount)}</span>
                </p>
                <PayHow payment={payments.get(t.to.id) ?? null} to={t.to.name} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
