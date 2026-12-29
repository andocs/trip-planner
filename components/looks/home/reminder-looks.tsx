"use client";

import { BellRing, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useReminders } from "@/components/home/reminders-card";
import { Card, CardTitle } from "@/components/ui/card";
import type { AutoReminder } from "@/lib/reminders";
import { cn } from "@/lib/utils";

export type ReminderLook = "checklist" | "chips" | "timeline" | "ticker";

type Data = NonNullable<ReturnType<typeof useReminders>>;
type Props = Data & { className?: string };

function Shell({ className, more, children }: { className?: string; more: number; children: ReactNode }) {
  return (
    <Card aria-label="Reminders" className={cn("rounded-[calc(28px*var(--rs,1))] p-4 lg:p-5", className)}>
      <div className="flex items-center justify-between">
        <CardTitle>Reminders</CardTitle>
        <Link href="/pack?tab=reminders" className="inline-flex min-h-11 items-center text-sm font-bold text-teal">
          All
        </Link>
      </div>
      {children}
      {more > 0 && (
        <Link href="/pack?tab=reminders" className="mt-2 flex min-h-11 items-center text-sm font-bold text-teal">
          +{more} more
        </Link>
      )}
    </Card>
  );
}

function DismissButton({ r, dismiss }: { r: AutoReminder; dismiss: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => dismiss(r.id)}
      aria-label={`Dismiss: ${r.title}, ${r.detail}`}
      className="grid size-11 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-surface"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}

function Words({ r }: { r: AutoReminder }) {
  return (
    <Link href={r.href} className="block min-h-11 min-w-0 flex-1 py-1 text-sm leading-snug break-words">
      <span className="block font-bold">{r.title}</span>
      <span className="text-fg-muted">{r.detail}</span>
    </Link>
  );
}

/** The circle ticks a reminder off, which dismisses it on this device. Own notes are edited in Pack. */
function Checklist({ className, shown, mine, more, dismiss }: Props) {
  return (
    <Shell className={className} more={more}>
      <ul className="mt-1 grid gap-2">
        {shown.map((r) => (
          <li key={r.id} className="flex items-center gap-1.5 rounded-2xl bg-surface-2 py-1.5 pr-3 pl-1">
            <button
              type="button"
              onClick={() => dismiss(r.id)}
              aria-label={`Dismiss: ${r.title}, ${r.detail}`}
              className="lk-tick grid size-11 shrink-0 place-items-center"
            >
              <span className="grid size-6 place-items-center rounded-full border-2 border-line-strong bg-surface">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
            </button>
            <Words r={r} />
          </li>
        ))}
        {mine.map((n) => (
          <li key={n.id} className="flex min-h-14 items-center gap-1.5 rounded-2xl bg-surface-2 py-1.5 pr-3 pl-1">
            <span className="grid size-11 shrink-0 place-items-center text-fg-muted" aria-hidden>
              <BellRing className="size-[18px]" />
            </span>
            <span className="min-w-0 text-sm break-words">{n.text}</span>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function Chips({ className, shown, mine, more, dismiss }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const chips = [
    ...shown.map((r) => ({ id: r.id, short: r.title, full: `${r.title}: ${r.detail}`, auto: r as AutoReminder | null })),
    ...mine.map((n) => ({ id: n.id, short: n.text, full: n.text, auto: null })),
  ];
  return (
    <Shell className={className} more={more}>
      <ul className="mt-1 flex flex-wrap gap-2">
        {chips.map((c) => {
          const on = open === c.id;
          return (
            <li
              key={c.id}
              className={cn(
                "max-w-full min-w-0",
                on ? "basis-full rounded-[calc(18px*var(--rs,1))] bg-teal-tint" : "rounded-full bg-surface-2",
              )}
            >
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : c.id)}
                className="flex min-h-11 w-full items-center gap-2 rounded-full px-3.5 py-2 text-left text-[13px] leading-snug"
              >
                <BellRing className="size-3.5 shrink-0 text-teal" aria-hidden />
                <span className={on ? "break-words" : "max-w-56 truncate"}>{on ? c.full : c.short}</span>
              </button>
              {on && c.auto && (
                <div className="flex items-center justify-between pr-1 pl-3.5">
                  <Link href={c.auto.href} className="inline-flex min-h-11 items-center text-sm font-bold text-teal">
                    Open
                  </Link>
                  <DismissButton r={c.auto} dismiss={dismiss} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

/** `days` is very large for a reminder with no date (lib/reminders.ts). */
const when = (days: number) =>
  days >= 10_000 ? "Before you go" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;

function Timeline({ className, shown, mine, more, dismiss }: Props) {
  return (
    <Shell className={className} more={more}>
      <ol className="lk-remline mt-2">
        {shown.map((r) => (
          <li key={r.id}>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-fg-muted">{when(r.days)}</span>
              <Words r={r} />
            </span>
            <DismissButton r={r} dismiss={dismiss} />
          </li>
        ))}
        {mine.map((n) => (
          <li key={n.id}>
            <span className="min-w-0 flex-1 pb-2">
              <span className="block text-xs font-bold text-fg-muted">Your note</span>
              <span className="block text-sm break-words">{n.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

function Ticker({ className, shown, mine, more, dismiss }: Props) {
  const [at, setAt] = useState(0);
  const all = [
    ...shown.map((r) => ({ id: r.id, auto: r as AutoReminder | null, text: r.detail })),
    ...mine.map((n) => ({ id: n.id, auto: null, text: n.text })),
  ];
  const n = all.length;
  if (n === 0) return null;
  const i = at % n;
  const item = all[i];
  const step = (by: number) => setAt((i + by + n) % n);
  const arrow = "grid size-11 place-items-center rounded-full bg-surface-2 hover:bg-teal-tint";

  return (
    <Shell className={className} more={more}>
      <div
        key={item.id}
        className="lk-tickcard mt-1 flex min-h-28 items-center gap-3.5 rounded-[calc(22px*var(--rs,1))] p-4 text-accent-ink"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-ink/15" aria-hidden>
          <BellRing className="size-5" />
        </span>
        {item.auto ? (
          <Link href={item.auto.href} className="min-w-0 flex-1 break-words">
            <span className="block font-bold">{item.auto.title}</span>
            <span className="text-sm">{item.text}</span>
          </Link>
        ) : (
          <p className="min-w-0 flex-1 text-[15px] break-words">{item.text}</p>
        )}
        {item.auto && (
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label={`Dismiss: ${item.auto.title}, ${item.text}`}
            className="grid size-11 shrink-0 place-items-center self-start rounded-full"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <button type="button" aria-label="Previous reminder" onClick={() => step(-1)} className={arrow}>
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <span className="text-xs font-bold text-fg-muted" aria-live="polite">
          {i + 1} of {n}
        </span>
        <button type="button" aria-label="Next reminder" onClick={() => step(1)} className={arrow}>
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
    </Shell>
  );
}

const LOOKS = { checklist: Checklist, chips: Chips, timeline: Timeline, ticker: Ticker };

export function ReminderVariant({ look, className }: { look: ReminderLook; className?: string }) {
  const reminders = useReminders();
  if (!reminders) return null;
  const Look = LOOKS[look];
  return <Look {...reminders} className={className} />;
}
