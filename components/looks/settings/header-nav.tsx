"use client";

import { ToggleGroup } from "radix-ui";
import { ICONS } from "@/components/looks/settings/side-menu";
import { cn } from "@/lib/utils";

/** The header looks other than the side menu: underline tabs, icon tiles, anchor chips and sticky pills. */
export function HeaderNav<V extends string>({
  kind,
  value,
  onChange,
  options,
}: {
  kind: "line" | "tiles" | "scroll" | "sticky";
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string }[];
}) {
  const sticky = "sticky top-0 z-30 -mx-1 bg-ground/85 px-1 py-2.5 backdrop-blur-md";

  // Every section is on the page, so these are links within it: tapping the current one scrolls to it again.
  if (kind === "scroll")
    return (
      <nav aria-label="Settings section" className={cn("flex flex-wrap gap-2", sticky)}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-current={value === o.value ? "true" : undefined}
            onClick={() => onChange(o.value)}
            className="min-h-11 min-w-16 rounded-full bg-surface px-4 text-sm font-bold text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg motion-reduce:transition-none"
          >
            {o.label}
          </button>
        ))}
      </nav>
    );

  const group = (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(v) => v && onChange(v as V)}
      aria-label="Settings section"
      className={cn(
        kind === "line" ? "flex flex-wrap gap-x-6" : "grid grid-cols-[repeat(4,minmax(0,1fr))]",
        kind === "tiles" && "gap-2 lg:gap-3",
        kind === "sticky" && "gap-1.5",
      )}
    >
      {options.map((o) => {
        const Icon = ICONS[o.value];
        return (
          <ToggleGroup.Item
            key={o.value}
            value={o.value}
            className={cn(
              "group inline-flex min-w-0 items-center justify-center font-bold text-fg-muted transition-colors motion-reduce:transition-none data-[state=on]:text-fg",
              kind === "line" && "min-h-11 min-w-11 border-b-[3px] border-transparent px-0.5 data-[state=on]:border-teal",
              kind === "tiles" &&
                "flex-col gap-2 rounded-[calc(22px*var(--rs,1))] bg-surface px-1 py-3.5 text-sm data-[state=on]:bg-teal-tint",
              kind === "sticky" && "min-h-11 gap-1.5 rounded-full bg-surface px-1.5 text-[13px] data-[state=on]:bg-teal-tint",
            )}
          >
            {kind === "tiles" && Icon && (
              <span className="grid size-11 place-items-center rounded-[calc(14px*var(--rs,1))] bg-surface-2 text-teal group-data-[state=on]:bg-teal group-data-[state=on]:text-teal-ink">
                <Icon className="size-[22px]" aria-hidden />
              </span>
            )}
            {kind === "sticky" && Icon && <Icon className="size-4 shrink-0" aria-hidden />}
            <span className="truncate">{o.label}</span>
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
  return kind === "sticky" ? <div className={sticky}>{group}</div> : group;
}
