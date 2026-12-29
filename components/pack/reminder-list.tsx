"use client";

import { BellRing } from "lucide-react";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { Card } from "@/components/ui/card";
import { SwipeRow } from "@/components/ui/swipe-row";
import type { Row } from "@/lib/queries/table";

const ReminderAlt = dynamic(() => import("@/components/looks/pack/reminder-alt").then((m) => m.ReminderAlt));

type Reminder = Row<"reminders">;

/** The reminders themselves, in whichever look is picked. */
export function ReminderList({
  reminders,
  onOpen,
  onRemove,
}: {
  reminders: Reminder[];
  onOpen: (r: Reminder) => void;
  onRemove: (r: Reminder) => void;
}) {
  const variant = useLook("pack").rlist;
  if (variant === "cards" || variant === "tick")
    return <ReminderAlt variant={variant} reminders={reminders} onOpen={onOpen} onRemove={onRemove} />;
  return variant === "notes" ? (
    <ul className="pk-notes">
      {reminders.map((r) => (
        <SwipeRow
          key={r.id}
          className="pk-note"
          label={`${r.text}. Edit`}
          onOpen={() => onOpen(r)}
          onSwipeDelete={() => onRemove(r)}
        >
          <span className="min-w-0 flex-1 text-sm break-words">{r.text}</span>
        </SwipeRow>
      ))}
    </ul>
  ) : (
    <Card className="p-2">
      <ul className="divide-y divide-border">
        {reminders.map((r) => (
          <SwipeRow key={r.id} label={`${r.text}. Edit`} onOpen={() => onOpen(r)} onSwipeDelete={() => onRemove(r)}>
            <BellRing className="size-4 shrink-0 text-gold" aria-hidden />
            <span className="min-w-0 flex-1 text-sm">{r.text}</span>
          </SwipeRow>
        ))}
      </ul>
    </Card>
  );
}
