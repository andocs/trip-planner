"use client";

import { BellRing, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { SwipeRow } from "@/components/ui/swipe-row";
import type { Row } from "@/lib/queries/table";

type Reminder = Row<"reminders">;

/** "Cards" and "Ticker" reminders. */
export function ReminderAlt({
  variant,
  reminders,
  onOpen,
  onRemove,
}: {
  variant: string;
  reminders: Reminder[];
  onOpen: (r: Reminder) => void;
  onRemove: (r: Reminder) => void;
}) {
  const [at, setAt] = useState(0);
  const row = (r: Reminder) => ({
    label: `${r.text}. Edit`,
    onOpen: () => onOpen(r),
    onSwipeDelete: () => onRemove(r),
  });

  if (variant === "tick") {
    const n = reminders.length;
    const i = Math.min(at, n - 1);
    const r = reminders[i];
    if (!r) return null;
    const step = (d: number) => setAt((i + d + n) % n);
    return (
      <div className="max-w-2xl">
        <ul className="pk-tick">
          <SwipeRow key={r.id} {...row(r)}>
            <span className="pk-tick-icon">
              <BellRing className="size-[22px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 break-words">{r.text}</span>
          </SwipeRow>
        </ul>
        <div className="mt-2 flex items-center justify-between">
          <button type="button" className="pk-step" aria-label="Previous reminder" onClick={() => step(-1)}>
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <p className="font-mono text-xs font-bold text-fg-muted" aria-live="polite">
            {i + 1} of {n}
          </p>
          <button type="button" className="pk-step" aria-label="Next reminder" onClick={() => step(1)}>
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    );
  }

  return (
    <ul className="pk-rcards">
      {reminders.map((r) => (
        <SwipeRow key={r.id} {...row(r)} className="pk-rcard">
          <span className="pk-rcard-icon">
            <BellRing className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1 text-sm break-words">{r.text}</span>
        </SwipeRow>
      ))}
    </ul>
  );
}
