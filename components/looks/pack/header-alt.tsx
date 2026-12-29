"use client";

import { ArrangeKebab } from "@/components/arrange/arrange";
import { ToggleGroup } from "radix-ui";
import { usePackTabs } from "@/components/looks/pack/use-pack-tabs";
import type { Tab } from "@/components/looks/pack/section-header";

/** "Underline Tabs", "Tab Cards", "Compact Pill" and "Sticky Icons". */
export function HeaderAlt({
  variant,
  value,
  onChange,
}: {
  variant: string;
  value: Tab;
  onChange: (v: Tab) => void;
}) {
  const tabs = usePackTabs();
  const cards = variant === "cards";
  const icons = cards || variant === "sticky";
  return (
    <div className={`pk-head pk-head-${variant}`}>
      <h1 className="font-display text-2xl font-extrabold lg:text-3xl">Pack</h1>
      {/* Tab Cards take their own row, so there the menu stays beside the title. */}
      <ArrangeKebab className={cards ? "ml-auto" : "ml-auto sm:order-last"} />
      <ToggleGroup.Root
        type="single"
        value={value}
        onValueChange={(v) => v && onChange(v as Tab)}
        aria-label="Pack section"
        className="pk-head-nav"
      >
        {tabs.map(({ value: v, label, Icon, count }) => (
          <ToggleGroup.Item key={v} value={v} className="pk-head-tab">
            {icons && (
              <span className="pk-head-icon">
                <Icon className="size-[18px]" aria-hidden />
              </span>
            )}
            <span className="pk-head-label">{label}</span>
            {cards && count !== undefined && <span className="pk-head-count">{count}</span>}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  );
}
