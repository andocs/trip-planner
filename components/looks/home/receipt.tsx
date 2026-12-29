"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { plannedSentence } from "@/components/home/dashboard";
import { useTrip } from "@/components/trip-gate";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Progress } from "@/components/ui/progress";
import type { Settlement } from "@/lib/calc";
import { formatMoney, formatPercent } from "@/lib/format";
import { parsePayment, payLines, type Payment } from "@/lib/payment";
import type { Budget } from "@/lib/queries/budget";
import { useRows } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

function Line({ label, value, total }: { label: string; value: number; total?: boolean }) {
  return (
    <div className={cn("flex items-baseline gap-1.5", total ? "text-lg" : "text-sm")}>
      <dt className={cn(total && "uppercase")}>{label}</dt>
      <span className="lk-leader" aria-hidden />
      <dd className="font-extrabold tabular-nums">
        <AnimatedNumber value={value} />
      </dd>
    </div>
  );
}

/** Home money card, "Receipt". Same numbers and progress bars as the plain tiles. */
export function ReceiptMoney({ budget }: { budget: Budget }) {
  const trip = useTrip();
  return (
    <div className="lk-paper">
      <p className="text-center text-base font-extrabold tracking-[0.3em]">BUDGET</p>
      <p className="lk-paper-muted mt-0.5 mb-3 text-center text-[11px] uppercase">
        Amounts in {trip.home_currency} · {trip.name}
      </p>
      <dl className="space-y-1.5">
        <Line label="Budget" value={budget.budget} />
        <Line label="Planned" value={budget.planned} />
        <Line label="Spent" value={budget.spent} />
        <div className="lk-rule">
          <Line label={budget.left < 0 ? "Over" : "Left"} value={Math.abs(budget.left)} total />
        </div>
      </dl>
      <div className="mt-3 space-y-1.5">
        <Progress value={budget.plannedPercent} tone="teal" label="Budget planned" className="h-1.5" />
        <p className="lk-paper-muted text-xs">{plannedSentence(budget)}</p>
        <Progress value={budget.percent} tone="coral" label="Budget used" className="h-1.5" />
        <p className="lk-paper-muted text-xs">
          {budget.budget > 0 ? `${formatPercent(budget.percent)} used.` : "No budget set."}
        </p>
      </div>
    </div>
  );
}

/** Home "Who owes whom", "Receipt": one line per transfer, with how to pay under it. */
export function ReceiptOwes({ settlement }: { settlement: Settlement }) {
  const trip = useTrip();
  const travelers = useRows("travelers").data;
  const payments = useMemo(() => new Map((travelers ?? []).map((t) => [t.id, parsePayment(t.payment)])), [travelers]);
  const { transfers, rows } = settlement;
  const involved = new Set(transfers.flatMap((t) => [t.from.id, t.to.id]));

  return (
    <section className="lk-paper">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-mono text-sm font-extrabold tracking-[0.2em] uppercase">Who owes whom</h2>
        <Link href="/spend" className="inline-flex min-h-11 items-center text-sm font-bold underline">
          Details
        </Link>
      </div>
      {rows.length < 2 ? (
        <p className="lk-paper-muted text-sm">Add at least two travelers to split costs.</p>
      ) : transfers.length === 0 ? (
        <p className="lk-paper-muted text-sm">
          {settlement.total > 0 ? "All square. Nobody owes anything." : "No expenses yet."}
        </p>
      ) : (
        <>
          <ul className="space-y-2">
            {transfers.map((t) => (
              <li key={`${t.from.id}-${t.to.id}`}>
                <div className="flex items-baseline gap-1.5 text-sm">
                  <span className="min-w-0 break-words uppercase">
                    {t.from.name} <span aria-hidden>→</span>
                    <span className="sr-only">pays</span> {t.to.name}
                  </span>
                  <span className="lk-leader" aria-hidden />
                  <span className="font-extrabold whitespace-nowrap tabular-nums">
                    {formatMoney(t.amount, trip.home_currency)}
                  </span>
                </div>
                <PayLines payment={payments.get(t.to.id) ?? null} to={t.to.name} />
              </li>
            ))}
          </ul>
          <p className="lk-paper-muted mt-2.5 text-center text-[11px] uppercase">
            {transfers.length} {transfers.length === 1 ? "transfer" : "transfers"}
            {involved.size < rows.length && " · everyone else is even"}
          </p>
        </>
      )}
    </section>
  );
}

export function PayLines({
  payment,
  to,
  muted = "lk-paper-muted",
}: {
  payment: Payment | null;
  to: string;
  /** The quieter text colour, for a card that isn't paper. */
  muted?: string;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const lines = payLines(payment);
  if (lines.length === 0) return null;
  const copy = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value).then(
      () => {
        setCopied(key);
        setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
      },
      () => {},
    );
  };
  return (
    <ul className="mt-1 text-xs">
      {lines.map((l) => (
        <li key={l.key} className="flex items-center gap-1.5">
          <span className="w-20 shrink-0 font-bold">{l.label}</span>
          <span className={cn("min-w-0 flex-1 truncate", muted)}>{l.value}</span>
          <button
            type="button"
            onClick={() => copy(l.key, l.value)}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full"
            aria-label={`Copy ${to}'s ${l.label} details`}
          >
            {copied === l.key ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  );
}
