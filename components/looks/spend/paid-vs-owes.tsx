"use client";

import { useTrip } from "@/components/trip-gate";
import type { Settlement } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

/** "Paid vs Owes": two bars per traveler with the balance beside them. */
export function PaidVsOwes({ rows }: { rows: Settlement["rows"] }) {
  const cur = useTrip().home_currency;
  const max = Math.max(1, ...rows.flatMap((r) => [r.paid, r.share]));
  const bar = (amount: number, tone: string) => (
    <span className={cn("block h-2.5 rounded-full", tone)} style={{ width: `${(amount / max) * 100}%` }} aria-hidden />
  );
  const dot = (tone: string) => <span className={cn("inline-block size-2 rounded-full", tone)} aria-hidden />;

  return (
    <ul aria-label="Paid, share owed and balance per traveler" className="space-y-3 text-sm tabular-nums">
      {rows.map((r) => (
        <li key={r.traveler.id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-bold">{r.traveler.name}</span>
            <span
              className={cn(
                "shrink-0 font-extrabold",
                r.balance >= 0.5 ? "text-teal" : r.balance <= -0.5 ? "text-danger" : "text-fg-muted",
              )}
            >
              <span className="sr-only">Balance </span>
              {r.balance > 0 ? "+" : ""}
              {formatMoney(r.balance, cur)}
            </span>
          </div>
          <div className="mt-1 space-y-1">
            {bar(r.paid, "bg-teal")}
            {bar(r.share, "bg-accent-text")}
          </div>
          <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-fg-muted">
            <span className="flex items-center gap-1.5">
              {dot("bg-teal")}Paid {formatMoney(r.paid, cur)}
            </span>
            <span className="flex items-center gap-1.5">
              {dot("bg-accent-text")}Owes {formatMoney(r.share, cur)}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
