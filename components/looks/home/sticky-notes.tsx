"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useReminders } from "@/components/home/reminders-card";
import { CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Home reminders, "Sticky Notes": the same reminders, links and dismiss buttons as the list, as paper notes. */
export function StickyNotes({ className }: { className?: string }) {
  const reminders = useReminders();
  if (!reminders) return null;
  const { shown, mine, more, dismiss } = reminders;

  return (
    <section aria-label="Reminders" className={cn("lk-notes rounded-[calc(28px*var(--rs,1))] p-4 lg:p-5", className)}>
      <div className="flex items-center justify-between">
        <CardTitle>Reminders</CardTitle>
        <Link href="/pack?tab=reminders" className="inline-flex min-h-11 items-center text-sm font-bold text-teal">
          All
        </Link>
      </div>
      <ul className="mt-1 grid grid-cols-2 gap-3">
        {shown.map((r) => (
          <li key={r.id} className="lk-note flex flex-col">
            <Link href={r.href} className="block flex-1 px-3 pt-3 pb-1">
              <span className="block text-sm leading-tight font-bold break-words">{r.title}</span>
              <span className="mt-1 line-clamp-3 text-[13px] leading-snug break-words">{r.detail}</span>
            </Link>
            <button
              type="button"
              onClick={() => dismiss(r.id)}
              aria-label={`Dismiss: ${r.title}, ${r.detail}`}
              className="grid size-11 place-items-center self-end rounded-full"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {mine.map((n) => (
          <li key={n.id} className="lk-note px-3 pt-3 pb-4 text-[13.5px] leading-snug break-words">
            {n.text}
          </li>
        ))}
      </ul>
      {more > 0 && (
        <Link href="/pack?tab=reminders" className="mt-2 flex min-h-11 items-center text-sm font-bold text-teal">
          +{more} more
        </Link>
      )}
    </section>
  );
}
