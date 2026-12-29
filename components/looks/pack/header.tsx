"use client";

import { ArrangeKebab } from "@/components/arrange/arrange";
import { ToggleGroup } from "radix-ui";
import { usePackTabs } from "@/components/looks/pack/use-pack-tabs";

/** "Icon Tabs + Counts": the title, then the three sections as tiles with an icon and a count. */
export function PackHeader<V extends "packing" | "gifts" | "reminders">({
  value,
  onChange,
}: {
  value: V;
  onChange: (v: V) => void;
}) {
  const tabs = usePackTabs();

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <h1 className="font-display text-2xl font-extrabold lg:text-3xl">Pack</h1>
      {/* Beside the title on a phone (the tabs wrap below), at the far end from sm up. */}
      <ArrangeKebab className="ml-auto sm:order-last" />
      <ToggleGroup.Root
        type="single"
        value={value}
        onValueChange={(v) => v && onChange(v as V)}
        aria-label="Pack section"
        className="flex w-full gap-2 sm:w-auto"
      >
        {tabs.map(({ value: v, label, Icon, count }) => (
          <ToggleGroup.Item key={v} value={v} className="pk-tab">
            <Icon className="size-[18px]" aria-hidden />
            <span>{label}</span>
            {count !== undefined && <span className="pk-tab-count">{count}</span>}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  );
}
