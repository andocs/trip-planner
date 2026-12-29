"use client";

import { ArrowUpDown, ChevronDown, Info } from "lucide-react";
import type { ReactNode } from "react";
import { KINDS, type BoardFiltersProps, type Kind, type Sort } from "@/components/board/board-filters";
import { Select } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { Decision } from "@/lib/drafts";
import { cn } from "@/lib/utils";

/** The Single Toolbar, Side Panel, Dropdowns and Sticky Toolbar filters. */
export function FilterLooks({ look, decision, onDecision, counts, kind, onKind, ofKind, sort, onSort, canEdit, stacked }: BoardFiltersProps & { look: string }) {
  const side = look === "side";
  const note = (
    <p className={side ? "pl-side-note flex items-center gap-2 text-[13px] text-fg-muted" : "sr-only"}>
      <Info className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
      Drafts are ideas. They don&rsquo;t count toward the budget, totals or exports until {canEdit ? "you confirm" : "the owner confirms"} them.
    </p>
  );

  if (look === "dropdown") {
    const box = (label: string, value: string, onChange: (v: string) => void, options: [string, string][]): ReactNode => (
      <label className={cn("relative flex min-w-0 flex-1 flex-col rounded-[calc(18px*var(--rs,1))] bg-surface px-3.5 pt-2", !stacked && "lg:min-w-[170px] lg:flex-none")}>
        <span className="font-mono text-[10px] font-bold tracking-widest text-fg-muted uppercase">{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full cursor-pointer appearance-none bg-transparent pr-5 font-bold text-fg">
          {options.map(([v, text]) => (
            <option key={v} value={v} className="bg-surface text-fg">
              {text}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 bottom-3.5 size-4 text-fg-muted" aria-hidden />
      </label>
    );
    return (
      <>
        <div className="flex flex-wrap gap-2.5">
          {box("Show", decision, (v) => onDecision(v as Decision), [
            ["draft", `Drafts · ${counts.draft}`],
            ["confirmed", `Confirmed · ${counts.confirmed}`],
            ["dropped", `Dropped · ${counts.dropped}`],
          ])}
          {box("Type", kind, (v) => onKind(v as Kind), KINDS.map((k) => [k.value, `${k.label} · ${ofKind(k.value)}`]))}
          {box("Sort", sort, (v) => onSort(v as Sort), [
            ["votes", "Most votes"],
            ["new", "Newest"],
          ])}
        </div>
        {note}
      </>
    );
  }

  return (
    <>
      <div
        className={cn(
          side
            ? "pl-side-panel flex flex-col items-stretch gap-4 rounded-[calc(24px*var(--rs,1))] bg-surface p-4"
            : "flex flex-wrap items-center gap-x-4 gap-y-2.5",
          look === "sticky" && "pl-filters-sticky",
        )}
      >
        <Segmented<Decision>
          label="Show"
          value={decision}
          onChange={onDecision}
          className={side ? "flex w-full flex-col rounded-[calc(18px*var(--rs,1))]" : cn("flex w-full", !stacked && "lg:w-auto")}
          itemClassName={side ? "justify-start px-3.5" : "px-3 whitespace-nowrap"}
          options={[
            { value: "draft", label: `Draft ${counts.draft}` },
            { value: "confirmed", label: `Confirmed ${counts.confirmed}` },
            { value: "dropped", label: `Dropped ${counts.dropped}` },
          ]}
        />
        <div role="group" aria-label="Type" className={cn("flex min-w-0 gap-1", side ? "flex-col" : "flex-1 [scrollbar-width:none] overflow-x-auto")}>
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              aria-pressed={kind === k.value}
              onClick={() => onKind(k.value)}
              data-lcat={k.value}
              className={cn(
                "pl-dotchip inline-flex min-h-11 shrink-0 items-center gap-1.5 px-3 text-[13px] font-bold",
                side ? "rounded-[calc(14px*var(--rs,1))]" : "rounded-full",
              )}
            >
              <span className="pl-dot size-2 shrink-0 rounded-full" aria-hidden />
              {k.label}
              <span className={cn("font-mono text-xs", side && "ml-auto")}>{ofKind(k.value)}</span>
            </button>
          ))}
        </div>
        <label className={cn("relative shrink-0", !side && "ml-auto")}>
          <span className="sr-only">Sort</span>
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <Select value={sort} onChange={(e) => onSort(e.target.value as Sort)} className={cn("min-h-11 rounded-full border-0 bg-transparent py-0 pr-6 pl-9 text-sm font-bold", side ? "w-full" : "w-auto")}>
            <option value="votes">Most votes</option>
            <option value="new">Newest</option>
          </Select>
        </label>
      </div>
      {note}
    </>
  );
}
