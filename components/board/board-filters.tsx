"use client";

import { ArrowUpDown, Info } from "lucide-react";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { Select } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { Decision, IdeaKind } from "@/lib/drafts";
import { cn } from "@/lib/utils";

export type Kind = IdeaKind | "all";
export type Sort = "votes" | "new";

const FilterLooks = dynamic(() => import("@/components/looks/places/filter-looks").then((m) => m.FilterLooks));
const VARIANTS = ["toolbar", "side", "dropdown", "sticky"];

export const KINDS: { value: Kind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "stay", label: "Stays" },
  { value: "food", label: "Food" },
  { value: "sight", label: "Sights" },
];

export type BoardFiltersProps = {
  decision: Decision;
  onDecision: (d: Decision) => void;
  counts: Record<Decision, number>;
  kind: Kind;
  onKind: (k: Kind) => void;
  ofKind: (k: Kind) => number;
  sort: Sort;
  onSort: (s: Sort) => void;
  canEdit: boolean;
  stacked?: boolean;
};

/**
 * The Board's filters: Draft / Confirmed / Dropped, the type chips, Sort, and the note about drafts.
 * `stacked` keeps the phone layout at any window width (for the narrow Settings preview).
 */
export function BoardFilters(props: BoardFiltersProps) {
  const { decision, onDecision, counts, kind, onKind, ofKind, sort, onSort, canEdit, stacked } = props;
  const look = useLook("places").filters ?? "current";
  const chips = look === "chips";
  if (VARIANTS.includes(look)) return <FilterLooks {...props} look={look} />;

  return (
    <>
      {/* lg:flex-wrap: when the tabs, type chips, Add and Sort do not fit on one line the chips move below the tabs, never cut off. */}
      <div className={cn("flex flex-col gap-2.5", !chips && !stacked && "lg:flex-row lg:flex-wrap lg:items-center lg:justify-between")}>
        <Segmented<Decision>
          label="Show"
          value={decision}
          onChange={onDecision}
          className={cn("flex w-full lg:w-auto lg:min-w-88", chips && "pl-status-tabs self-start lg:min-w-0")}
          itemClassName="px-2 whitespace-nowrap sm:px-4"
          options={[
            { value: "draft", label: `Draft ${counts.draft}` },
            { value: "confirmed", label: `Confirmed ${counts.confirmed}` },
            { value: "dropped", label: `Dropped ${counts.dropped}` },
          ]}
        />
        <div className={cn("flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1", !stacked && "lg:min-w-184 lg:flex-1 lg:flex-nowrap")}>
          <div
            role="group"
            aria-label="Type"
            className={cn(
              "flex basis-full [scrollbar-width:none] gap-2 overflow-x-auto py-0.5",
              !stacked && "lg:flex-1 lg:basis-0",
              chips && "gap-2.5",
            )}
          >
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                aria-pressed={kind === k.value}
                onClick={() => onKind(k.value)}
                data-lcat={k.value}
                className={cn(
                  "inline-flex shrink-0 items-center text-[15px] font-bold",
                  chips
                    ? "pl-chip min-h-[54px] gap-2.5 rounded-[calc(20px*var(--rs,1))] px-5"
                    : cn("min-h-11 gap-1.5 rounded-full px-4", kind === k.value ? "bg-ink text-ground" : "bg-surface text-fg ring-[1.5px] ring-line-strong"),
                )}
              >
                {k.label}
                <span className={chips ? "pl-chip-count rounded-full px-2 py-0.5 font-mono text-[13px] font-extrabold" : "font-mono text-xs opacity-80"}>{ofKind(k.value)}</span>
              </button>
            ))}
          </div>
          <label className="relative ml-auto shrink-0">
            <span className="sr-only">Sort</span>
            <ArrowUpDown
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
              aria-hidden
            />
            <Select
              value={sort}
              onChange={(e) => onSort(e.target.value as Sort)}
              className="min-h-11 w-auto rounded-full border-0 bg-transparent py-0 pr-6 pl-9 text-sm font-bold"
            >
              <option value="votes">Most votes</option>
              <option value="new">Newest</option>
            </Select>
          </label>
        </div>
      </div>

      {/* Count Chips drops this line from view; screen readers still get it. */}
      <p className={chips ? "sr-only" : "flex items-center gap-2 text-[13px] text-fg-muted"}>
        <Info className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
        Drafts are ideas. They don&rsquo;t count toward the budget, totals or exports until{" "}
        {canEdit ? "you confirm" : "the owner confirms"} them.
      </p>
    </>
  );
}
