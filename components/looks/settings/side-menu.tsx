"use client";

import { Database, Smartphone, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { ToggleGroup } from "radix-ui";

export const ICONS:Record<string, LucideIcon> = { trip: TrendingUp, people: Users, data: Database, app: Smartphone };

/** The Settings tabs as a side menu: a column beside the cards on desktop, above them on a phone. */
export function SideMenu<V extends string>({
  value,
  onChange,
  options,
}: {
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string }[];
}) {
  return (
    <div className="rounded-[calc(26px*var(--rs,1))] bg-surface p-4 shadow-card lg:sticky lg:top-3 lg:col-start-1 lg:row-start-1">
      {/* Not a heading: the page already has the "Settings" h1. */}
      <p aria-hidden className="mb-2 px-1 font-display text-lg font-extrabold">
        Settings
      </p>
      <ToggleGroup.Root
        type="single"
        orientation="vertical"
        value={value}
        onValueChange={(v) => v && onChange(v as V)}
        aria-label="Settings section"
        className="flex flex-col gap-1"
      >
        {options.map((o) => {
          const Icon = ICONS[o.value];
          return (
            <ToggleGroup.Item key={o.value} value={o.value} className="look-side-item">
              {Icon && <Icon className="size-[18px]" aria-hidden />}
              {o.label}
            </ToggleGroup.Item>
          );
        })}
      </ToggleGroup.Root>
    </div>
  );
}
