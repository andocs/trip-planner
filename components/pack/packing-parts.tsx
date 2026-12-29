"use client";

import { ChevronDown, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { useLook } from "@/components/look";
import { BigPercent } from "@/components/looks/pack/big-percent";
import { Ring } from "@/components/looks/pack/ring";
import { WhoseAvatars } from "@/components/looks/pack/whose-avatars";
import { EditOnly } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckButton } from "@/components/ui/check";
import { Select } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { SwipeRow } from "@/components/ui/swipe-row";
import { packedProgress } from "@/lib/calc";
import { formatPercent } from "@/lib/format";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

const ProgressAlt = dynamic(() => import("@/components/looks/pack/progress-alt").then((m) => m.ProgressAlt));
const OwnerChips = dynamic(() => import("@/components/looks/pack/owner-chips").then((m) => m.OwnerChips));

type Item = Row<"packing_items">;
export const ALL = "__all";
export const NONE = "Uncategorised";

/** The page's arrangement: one column, or two columns of lists on desktop (the first two children span both). */
export function PackingLayout({ children }: { children: ReactNode }) {
  const look = useLook("pack");
  const stacked = look.layout === "onecol" || look.layout === "accordion" || look.layout === "owner";
  return (
    <div
      className={cn(
        "space-y-3",
        look.layout === "threeup"
          ? "pk-three lg:grid lg:grid-cols-3 lg:items-start lg:gap-4 lg:space-y-0 lg:[&>*]:min-w-0 lg:[&>*:nth-child(-n+2)]:col-span-3"
          : !stacked &&
              "lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0 lg:[&>*:nth-child(-n+2)]:col-span-2",
      )}
    >
      {children}
    </div>
  );
}

/** How much of everything is packed. */
export function PackedProgress({ items }: { items: Item[] }) {
  const look = useLook("pack");
  const overall = packedProgress(items);
  if (look.progress !== "big" && look.progress !== "current") {
    const parts = [...new Set(items.map((i) => i.category ?? NONE))].map((name) => ({
      name,
      ...packedProgress(items.filter((i) => (i.category ?? NONE) === name)),
    }));
    return <ProgressAlt variant={look.progress} {...overall} verb="packed" label="Packed" parts={parts} />;
  }
  return look.progress === "big" ? (
    <BigPercent {...overall} verb="packed" label="Packed" />
  ) : (
    <Card>
      <div className="flex items-baseline justify-between">
        <p className="font-semibold">
          {overall.done} of {overall.total} packed
        </p>
        <p className="text-sm text-fg-muted tabular-nums">{formatPercent(overall.percent)}</p>
      </div>
      <Progress value={overall.percent} label="Packed" className="mt-2" />
    </Card>
  );
}

/** Whose items to show. */
export function WhoseFilter({
  people,
  value,
  onChange,
  total,
}: {
  people: string[];
  value: string;
  onChange: (v: string) => void;
  /** How many items "Everyone" covers, shown by the chip filters. */
  total?: number;
}) {
  const look = useLook("pack");
  if (look.filters === "chips" || look.filters === "sticky")
    return <OwnerChips people={people} total={total} allValue={ALL} value={value} onChange={onChange} />;
  return look.filters === "avatars" ? (
    <WhoseAvatars people={people} allValue={ALL} value={value} onChange={onChange} />
  ) : (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by whose"
      className={cn("min-h-11 w-auto text-sm", look.filters === "pills" ? "pk-select-pill" : "flex-1")}
    >
      <option value={ALL}>Everyone&rsquo;s</option>
      {people.map((p) => (
        <option key={p}>{p}</option>
      ))}
    </Select>
  );
}

/** One category's list: `all` counts towards its progress, `list` is what the filters leave to show. */
export function PackingList({
  cat,
  all,
  list,
  onAdd,
  onOpen,
  onRemove,
  onToggle,
  tag = (i) => i.whose,
  defaultOpen = true,
}: {
  cat: string;
  all: Item[];
  list: Item[];
  onAdd: () => void;
  onOpen: (i: Item) => void;
  onRemove: (i: Item) => void;
  onToggle: (i: Item, packed: boolean) => void;
  /** The small label at the end of a row. */
  tag?: (i: Item) => string | null;
  /** Whether the list starts unfolded in the Accordion layout. */
  defaultOpen?: boolean;
}) {
  const look = useLook("pack");
  const accordion = look.layout === "accordion";
  // Accordion and By Owner use the card look when the lists are left as today's.
  const style = look.lists === "current" && (accordion || look.layout === "owner") ? "cards" : look.lists;
  const dense = style === "dense";
  const plain = style === "current";
  const ringed = !plain;
  const [open, setOpen] = useState(defaultOpen);
  const p = packedProgress(all);
  return (
    <section
      aria-label={cat}
      className={cn(
        !dense && "rounded-[calc(20px*var(--rs,1))] bg-surface shadow-card",
        !dense && !plain && `pk-list pk-list-${style}`,
        style === "paper" && "pk-paper",
      )}
    >
      <header className={cn("flex items-center gap-3 py-1 pr-1", dense ? "pl-1" : "border-b border-border pl-4")}>
        {ringed && <Ring percent={p.percent} done={p.done} />}
        <div className="min-w-0 flex-1 py-2">
          <div className="flex items-baseline justify-between gap-2">
            {accordion ? (
              <h2 className="min-w-0 flex-1 font-display text-base font-extrabold">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                  className="flex min-h-11 w-full items-center gap-2 text-left"
                >
                  <span className="truncate">{cat}</span>
                  <ChevronDown className={cn("size-4 shrink-0", open && "rotate-180")} aria-hidden />
                </button>
              </h2>
            ) : (
              <h2 className="truncate font-display text-base font-extrabold">{cat}</h2>
            )}
            <span className="text-xs text-fg-muted tabular-nums">
              {p.done}/{p.total}
            </span>
          </div>
          <Progress value={p.percent} label={`${cat} packed`} className="mt-1.5 h-1.5" />
        </div>
        <EditOnly>
          <Button variant="ghost" size="icon" onClick={onAdd} aria-label={`Add to ${cat}`}>
            <Plus className="size-5" aria-hidden />
          </Button>
        </EditOnly>
      </header>
      <ul
        hidden={accordion && !open}
        className={
          accordion && !open ? undefined : dense ? "pk-dense-items" : style === "chips" ? "pk-chip-items" : "p-2"
        }
      >
        {list.map((i) => (
          <SwipeRow
            key={i.id}
            label={`${i.item}${i.whose ? ` (${i.whose})` : ""}. Edit`}
            onOpen={() => onOpen(i)}
            onSwipeDelete={() => onRemove(i)}
            leading={
              <CheckButton
                checked={i.packed}
                onChange={(packed) => onToggle(i, packed)}
                label={`Packed: ${i.item}${i.whose ? ` (${i.whose})` : ""}`}
                className="ml-1"
              />
            }
          >
            <span className={cn("min-w-0 flex-1 font-medium", i.packed && "text-fg-muted line-through")}>{i.item}</span>
            {style !== "chips" && tag(i) && (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-fg-muted",
                  dense ? "bg-surface" : "bg-surface-2 ring-1 ring-border",
                )}
              >
                {tag(i)}
              </span>
            )}
          </SwipeRow>
        ))}
      </ul>
    </section>
  );
}
