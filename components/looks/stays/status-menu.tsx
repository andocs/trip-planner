"use client";

import { Check } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { STATUSES, type Status } from "@/lib/constants";

/** The status list behind a stay card's status look. `children` is what the card shows. */
export function StatusMenu({
  status,
  label,
  onChange,
  children,
}: {
  status: string;
  label: string;
  onChange: (s: Status) => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="inline-flex min-h-11 shrink-0 items-center" aria-label={`${label}: ${status}. Change status`}>
        {children}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={4} className="z-50 min-w-40 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
          {STATUSES.map((s) => (
            <DropdownMenu.Item
              key={s}
              onSelect={() => onChange(s)}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-medium outline-none data-[highlighted]:bg-surface-2"
            >
              <span className="w-4">{s === status && <Check className="size-4 text-teal" aria-hidden />}</span>
              {s}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
