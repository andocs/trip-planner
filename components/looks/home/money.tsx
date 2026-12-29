"use client";

import { plannedSentence } from "@/components/home/dashboard";
import { useTrip } from "@/components/trip-gate";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";

export type MoneyLook = "ring" | "board" | "stacked" | "big";

const whole = (n: number) => Math.round(n).toLocaleString("en-US");
const usedText = (b: Budget) => (b.budget > 0 ? `${formatPercent(b.percent)} used.` : "No budget set.");
const leftLabel = (b: Budget) => (b.left < 0 ? "Over" : "Left");

/* Roots are divs, not sections: the phone sheet repaints its direct `section` children. */

function Ring({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const length = 2 * Math.PI * 65;
  const part = Math.min(1, Math.max(0, budget.percent / 100));
  return (
    <div className="lk-money-ring flex flex-wrap items-center gap-5 rounded-[calc(28px*var(--rs,1))] p-5 text-accent-ink">
      <div
        role="progressbar"
        aria-label="Budget used"
        aria-valuenow={Math.round(part * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative mx-auto size-[150px] shrink-0"
      >
        <svg viewBox="0 0 150 150" className="size-full -rotate-90" aria-hidden>
          <circle cx="75" cy="75" r="65" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="10" />
          {part > 0 && (
            <circle
              cx="75"
              cy="75"
              r="65"
              fill="none"
              stroke="var(--board-digit)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={length}
              strokeDashoffset={length * (1 - part)}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-bold tracking-widest uppercase">{leftLabel(budget)}</span>
          <span className="font-display text-2xl font-extrabold tabular-nums">
            <AnimatedNumber value={Math.abs(budget.left)} />
          </span>
          <span className="text-xs">{budget.budget > 0 ? `${formatPercent(budget.percent)} used` : "No budget"}</span>
        </span>
      </div>
      <dl className="grid min-w-32 flex-1 gap-2.5">
        {[
          ["Budget", budget.budget],
          ["Planned", budget.planned],
          ["Spent", budget.spent],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs">{label}</dt>
            <dd className="font-display text-xl font-extrabold tabular-nums">
              <AnimatedNumber value={value as number} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="w-full text-xs">
        {plannedSentence(budget)} Amounts in {trip.home_currency}.
      </p>
    </div>
  );
}

function FlapBoard({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const rows: [string, number][] = [
    [leftLabel(budget), Math.abs(budget.left)],
    ["Budget", budget.budget],
    ["Planned", budget.planned],
    ["Spent", budget.spent],
  ];
  return (
    <div className="rounded-[calc(28px*var(--rs,1))] bg-board p-5 text-accent-ink">
      <p className="font-mono text-[11px] font-bold tracking-[0.14em] uppercase">Budget board · {trip.home_currency}</p>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="mt-2.5 flex items-center justify-between gap-2">
            <dt className="font-mono text-[11px] font-bold tracking-[0.14em] uppercase">{label}</dt>
            <dd className="flex gap-[3px] font-mono text-lg font-extrabold text-board-digit">
              <span className="sr-only">{whole(value)}</span>
              {[...whole(value)].map((c, i) => (
                <span key={i} className={/\d/.test(c) ? "lk-money-flap" : "self-end"} aria-hidden>
                  {c}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs">
        {usedText(budget)} {plannedSentence(budget)}
      </p>
    </div>
  );
}

function Stacked({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const spent = Math.max(0, budget.spent);
  const planned = Math.max(0, budget.planned - spent);
  const free = Math.max(0, budget.budget - spent - planned);
  const total = spent + planned + free || 1;
  const parts = [
    { label: "Spent", value: spent, color: "bg-accent-text" },
    { label: "Planned, not spent", value: planned, color: "bg-teal" },
    { label: "Unplanned", value: free, color: "bg-line-strong" },
  ];
  return (
    <div className="rounded-[calc(28px*var(--rs,1))] bg-surface p-5 shadow-card">
      <p className="text-xs font-bold tracking-widest text-fg-muted uppercase">
        {budget.left < 0 ? "Over budget" : "Left to spend"}
      </p>
      <p className="mt-1 mb-2.5 font-display text-[42px] leading-tight font-extrabold tabular-nums">
        <AnimatedNumber value={Math.abs(budget.left)} />
      </p>
      <div className="flex h-4 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        {parts.map((p) => (
          <span key={p.label} className={p.color} style={{ width: `${(p.value / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5 text-[13px] text-fg-muted">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${p.color}`} aria-hidden />
            {p.label}
            <b className="ml-auto text-fg tabular-nums">{whole(p.value)}</b>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fg-muted">
        Budget {whole(budget.budget)} {trip.home_currency}. {usedText(budget)}
      </p>
    </div>
  );
}

function BigNumber({ budget }: { budget: Budget }) {
  const trip = useTrip();
  const on = Math.min(20, Math.max(0, Math.round(budget.percent / 5)));
  return (
    <div className="rounded-[calc(28px*var(--rs,1))] bg-surface p-5 shadow-card">
      <p className="text-xs font-bold text-fg-muted">{budget.left < 0 ? "Over budget" : "Left to spend"}</p>
      <p className="my-1 font-display text-[52px] leading-none font-extrabold tracking-tighter break-words tabular-nums lg:text-[60px]">
        <AnimatedNumber value={Math.abs(budget.left)} />
      </p>
      <p className="mb-3.5 text-[13px] text-fg-muted">
        of <b className="text-fg">{whole(budget.budget)}</b> {trip.home_currency} · planned {whole(budget.planned)} · spent{" "}
        <b className="text-fg">{whole(budget.spent)}</b>
      </p>
      <div
        role="progressbar"
        aria-label="Budget used"
        aria-valuenow={Math.min(100, Math.round(budget.percent))}
        aria-valuemin={0}
        aria-valuemax={100}
        className="flex gap-[3px]"
      >
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className={`h-2.5 flex-1 rounded-sm ${i < on ? "bg-accent-text" : "bg-line-strong"}`} />
        ))}
      </div>
      <p className="mt-2 text-xs text-fg-muted">{usedText(budget)}</p>
    </div>
  );
}

const LOOKS = { ring: Ring, board: FlapBoard, stacked: Stacked, big: BigNumber };

export function MoneyVariant({ look, budget }: { look: MoneyLook; budget: Budget }) {
  const Money = LOOKS[look];
  return <Money budget={budget} />;
}
