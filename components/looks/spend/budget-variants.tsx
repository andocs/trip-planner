"use client";

import { useTrip } from "@/components/trip-gate";
import { Card } from "@/components/ui/card";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Budget } from "@/lib/queries/budget";
import { cn } from "@/lib/utils";

export type BudgetVariantId = "ring" | "stack" | "big" | "board" | "dials";

const share = (percent: number) => Math.max(0, Math.min(100, percent));
const kicker = "block font-mono text-xs font-bold tracking-widest uppercase";

/** Ring, Stacked Bar, Big Left, Flap Board and Dials: the same figures as today's tiles. */
export function BudgetVariant({ variant, budget }: { variant: BudgetVariantId; budget: Budget }) {
  const cur = useTrip().home_currency;
  const money = (n: number) => formatMoney(n, cur);
  const has = budget.budget > 0;
  const over = budget.left < 0;
  const leftLabel = over ? "Over budget" : "Left to spend";
  const left = money(Math.abs(budget.left));
  const note = !has
    ? "Set a total budget in Settings."
    : budget.unplanned >= 0
      ? `${money(budget.unplanned)} still to plan.`
      : `The plan is ${money(-budget.unplanned)} over budget.`;
  const figures: [string, number][] = [
    ["Budget", budget.budget],
    ["Planned", budget.planned],
    ["Spent", budget.spent],
  ];

  if (variant === "ring")
    return (
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-5">
          <div className="relative size-40 shrink-0">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r="54" fill="none" strokeWidth="10" className="stroke-surface-2" />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${share(budget.percent)} 100`}
                stroke={over ? "var(--danger)" : "var(--teal)"}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className={cn(kicker, "text-fg-muted")}>{over ? "Over" : "Left"}</span>
              <span className="text-sm font-extrabold break-all tabular-nums">{left}</span>
              {has && <span className="text-xs text-fg-muted">{formatPercent(budget.percent)} used</span>}
            </div>
          </div>
          <dl className="grid min-w-0 flex-1 basis-48 grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
            {figures.map(([label, n]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-bold text-fg-muted">{label}</dt>
                <dd className="text-lg font-extrabold break-words tabular-nums">{money(n)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="text-sm text-fg-muted">{note}</p>
      </Card>
    );

  if (variant === "stack") {
    const plannedOnly = Math.max(0, budget.planned - budget.spent);
    const unplanned = Math.max(0, budget.budget - budget.spent - plannedOnly);
    const total = budget.spent + plannedOnly + unplanned || 1;
    const parts = [
      { label: "Spent", n: budget.spent, tone: "bg-accent-text" },
      { label: "Planned, not spent", n: plannedOnly, tone: "bg-teal" },
      { label: "Not planned yet", n: unplanned, tone: "bg-muted" },
    ];
    return (
      <Card className="space-y-3">
        <p>
          <span className={cn(kicker, "text-fg-muted")}>{leftLabel}</span>
          <span className={cn("block font-display text-4xl font-extrabold break-words tabular-nums", over && "text-danger")}>
            {left}
          </span>
        </p>
        <div className="flex h-4 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          {parts.map((p) => (
            <span key={p.label} className={p.tone} style={{ width: `${(p.n / total) * 100}%` }} />
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-fg-muted">
          {[{ label: "Budget", n: budget.budget, tone: "" }, ...parts].map((p) => (
            <li key={p.label} className="flex items-center gap-2">
              {p.tone && <span className={cn("size-2.5 rounded-full", p.tone)} aria-hidden />}
              {p.label}
              <b className="text-fg tabular-nums">{money(p.n)}</b>
            </li>
          ))}
        </ul>
        {!has && <p className="text-sm text-fg-muted">{note}</p>}
      </Card>
    );
  }

  if (variant === "big") {
    const meter = (label: string, percent: number, tone: string) => (
      <div className="min-w-0 text-sm">
        {label} {formatPercent(percent)}
        <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
          <span className={cn("block h-full", tone)} style={{ width: `${share(percent)}%` }} />
        </span>
      </div>
    );
    return (
      <Card className="sp-gradient space-y-3">
        <p>
          <span className={kicker}>{leftLabel}</span>
          <span className="block font-display text-4xl font-extrabold break-words tabular-nums lg:text-5xl">{left}</span>
        </p>
        <ul className="flex flex-wrap gap-2 text-sm font-semibold">
          {figures.map(([label, n]) => (
            <li key={label} className="rounded-full bg-white/15 px-3 py-1">
              {label} {money(n)}
            </li>
          ))}
        </ul>
        {has ? (
          <div className="grid grid-cols-2 gap-4">
            {meter("Planned", budget.plannedPercent, "bg-white")}
            {meter("Used", budget.percent, "bg-board-digit")}
          </div>
        ) : (
          <p className="text-sm">{note}</p>
        )}
      </Card>
    );
  }

  if (variant === "board")
    return (
      <Card className="space-y-3 bg-board text-white">
        <div className="flex flex-wrap justify-between gap-x-7 gap-y-3">
          {[...figures, [over ? "Over" : "Left", Math.abs(budget.left)] as [string, number]].map(([label, n]) => (
            <div key={label} className="min-w-0">
              <span className={cn(kicker, "mb-1.5 opacity-70")}>
                {label} {cur}
              </span>
              <Flaps text={money(n).split(" ").slice(1).join(" ")} />
            </div>
          ))}
        </div>
        <p className="text-sm opacity-80">{note}</p>
      </Card>
    );

  const gauge = (label: string, percent: number, stroke: string, detail: string) => (
    <div className="min-w-0 max-w-72 flex-1 text-center">
      <div className="relative">
        <svg viewBox="0 0 180 100" className="w-full" aria-hidden>
          <path d="M20 90A70 70 0 0 1 160 90" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-surface-2" />
          <path
            d="M20 90A70 70 0 0 1 160 90"
            fill="none"
            strokeWidth="14"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${share(percent)} 100`}
            stroke={stroke}
          />
        </svg>
        <span className="absolute inset-x-0 bottom-0 font-display text-2xl font-extrabold tabular-nums">
          {formatPercent(percent)}
        </span>
      </div>
      <p className={cn(kicker, "mt-1")}>{label}</p>
      <p className="text-xs break-words text-fg-muted tabular-nums">{detail}</p>
    </div>
  );
  return (
    <Card className="space-y-3">
      <div className="flex justify-around gap-4">
        {gauge("Planned", budget.plannedPercent, "var(--teal)", `${money(budget.planned)} of ${money(budget.budget)}`)}
        {gauge(
          "Used",
          budget.percent,
          "var(--accent-text)",
          `${money(budget.spent)} spent · ${left} ${over ? "over" : "left"}`,
        )}
      </div>
      <p className="text-center text-sm text-fg-muted">{note}</p>
    </Card>
  );
}

/** Small departure-board digits; separators sit between the tiles. */
function Flaps({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="flex gap-0.5 font-mono text-base font-extrabold text-board-digit" aria-hidden>
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="sp-flap">
              {ch}
            </span>
          ) : (
            <span key={i} className="self-end">
              {ch}
            </span>
          ),
        )}
      </span>
    </>
  );
}
