"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { PayLines } from "@/components/looks/home/receipt";
import { useTrip } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardTitle } from "@/components/ui/card";
import type { Settlement, Transfer } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { parsePayment } from "@/lib/payment";
import { useRows } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

export type OwesLook = "balance" | "chip" | "pass";

type Draw = (t: Transfer, amount: string, order: Map<string, number>) => ReactNode;

const pays = (
  <>
    <ArrowRight className="size-4 shrink-0" aria-hidden />
    <span className="sr-only">pays</span>
  </>
);

const LOOKS: Record<OwesLook, Draw> = {
  balance: (t, amount) => (
    <>
      <div className="flex items-center gap-2.5 text-sm font-bold" aria-hidden>
        <span className="max-w-[35%] truncate">{t.from.name}</span>
        <span className="lk-balance h-3.5 flex-1 rounded-full" />
        <span className="max-w-[35%] truncate">{t.to.name}</span>
      </div>
      <p className="mt-2 text-sm break-words text-fg-muted">
        <b className="text-fg">{t.from.name}</b> owes <b className="text-fg">{t.to.name}</b> {amount}
      </p>
    </>
  ),
  chip: (t, amount, order) => (
    <p className="flex flex-wrap items-center gap-3 rounded-[calc(28px*var(--rs,1))] bg-surface-2 py-2.5 pr-4 pl-2.5 font-bold">
      <Avatar name={t.from.name} index={order.get(t.from.id)} />
      <span className="flex min-w-0 items-center gap-1.5 break-words">
        {t.from.name} {pays} {t.to.name}
      </span>
      <span className="ml-auto font-mono tabular-nums">{amount}</span>
    </p>
  ),
  pass: (t, amount) => (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[calc(18px*var(--rs,1))] bg-board p-4 text-accent-ink">
      <p className="min-w-0">
        <span className="block font-mono text-[10px] font-bold tracking-widest">FROM</span>
        <span className="block font-display text-xl font-extrabold break-words uppercase">{t.from.name}</span>
      </p>
      <span className="text-board-digit">{pays}</span>
      <p className="min-w-0">
        <span className="block font-mono text-[10px] font-bold tracking-widest">TO</span>
        <span className="block font-display text-xl font-extrabold break-words uppercase">{t.to.name}</span>
      </p>
      <p className="ml-auto border-l-[3px] border-dotted border-accent-ink/30 pl-3.5">
        <span className="block font-mono text-[10px] font-bold tracking-widest">AMOUNT</span>
        <span className="block font-mono text-base font-extrabold text-board-digit tabular-nums">{amount}</span>
      </p>
    </div>
  ),
};

/** Home "Who owes whom": the same transfers and payment details as the plain rows, drawn three ways. */
export function OwesVariant({ look, settlement }: { look: OwesLook; settlement: Settlement }) {
  const trip = useTrip();
  const travelers = useRows("travelers").data;
  const payments = useMemo(() => new Map((travelers ?? []).map((t) => [t.id, parsePayment(t.payment)])), [travelers]);
  const { transfers, rows } = settlement;
  const order = new Map(rows.map((r, i) => [r.traveler.id, i]));

  return (
    <Card className={cn("rounded-[calc(28px*var(--rs,1))] p-5")}>
      <div className="flex items-center justify-between gap-2">
        <CardTitle>Who owes whom</CardTitle>
        <Link href="/spend" className="inline-flex min-h-11 items-center text-sm font-bold text-teal">
          Details
        </Link>
      </div>
      {rows.length < 2 ? (
        <p className="text-sm text-fg-muted">Add at least two travelers to split costs.</p>
      ) : transfers.length === 0 ? (
        <p className="text-sm text-fg-muted">
          {settlement.total > 0 ? "All square. Nobody owes anything." : "No expenses yet."}
        </p>
      ) : (
        <ul className="mt-2 space-y-3">
          {transfers.map((t) => (
            <li key={`${t.from.id}-${t.to.id}`}>
              {LOOKS[look](t, formatMoney(t.amount, trip.home_currency), order)}
              <PayLines payment={payments.get(t.to.id) ?? null} to={t.to.name} muted="text-fg-muted" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
