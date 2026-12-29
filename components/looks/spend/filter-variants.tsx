"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Select } from "@/components/ui/field";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

/** Chips, Compact Pills and Sticky Chips. */
export function FilterVariant({
  variant,
  expenses,
  travelers,
  categories,
  allValue,
  noneValue,
  payer,
  setPayer,
  cat,
  setCat,
}: {
  variant: "chips" | "pills" | "sticky";
  expenses: Row<"expenses">[];
  travelers: Row<"travelers">[];
  categories: Row<"categories">[];
  allValue: string;
  noneValue: string;
  payer: string;
  setPayer: (v: string) => void;
  cat: string;
  setCat: (v: string) => void;
}) {
  if (variant === "pills")
    return (
      <div className="mt-3 flex flex-wrap gap-2 [&>*]:min-w-0">
        <Select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category" className="min-h-11 w-auto max-w-full rounded-full text-sm font-bold">
          <option value={allValue}>All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value={noneValue}>Uncategorised</option>
        </Select>
        <Select value={payer} onChange={(e) => setPayer(e.target.value)} aria-label="Filter by who paid" className="min-h-11 w-auto max-w-full rounded-full text-sm font-bold">
          <option value={allValue}>Anyone paid</option>
          {travelers.map((t) => (
            <option key={t.id} value={t.id}>
              Paid by {t.name}
            </option>
          ))}
          <option value={noneValue}>Payer not set</option>
        </Select>
      </div>
    );

  const known = new Set(categories.map((c) => c.id));
  const count = (id: string) =>
    expenses.filter((e) => (id === noneValue ? !e.category_id || !known.has(e.category_id) : e.category_id === id)).length;
  const sticky = variant === "sticky";
  // Sticky chips scroll sideways inside their own row, so they never cover much of a phone screen.
  const row = cn("flex min-w-0 gap-1.5", sticky ? "overflow-x-auto p-0.5 lg:flex-wrap" : "flex-wrap");

  const chip = (on: boolean, pick: () => void, key: string, children: ReactNode, label?: string) => (
    <button key={key} type="button" className="sp-pill shrink-0 gap-2" aria-pressed={on} aria-label={label} onClick={pick}>
      {children}
    </button>
  );
  const n = (value: number) => <span className="font-mono text-xs text-fg-muted">{value}</span>;

  return (
    <div className={cn("mt-3 space-y-2", sticky && "sp-chips-sticky")}>
      <div role="group" aria-label="Filter by category" className={row}>
        {chip(cat === allValue, () => setCat(allValue), allValue, <>All {n(expenses.length)}</>)}
        {categories
          .filter((c) => c.id === cat || count(c.id) > 0)
          .map((c) => chip(cat === c.id, () => setCat(c.id), c.id, <>{c.name} {n(count(c.id))}</>))}
        {(cat === noneValue || count(noneValue) > 0) &&
          chip(cat === noneValue, () => setCat(noneValue), noneValue, <>Uncategorised {n(count(noneValue))}</>)}
      </div>
      <div role="group" aria-label="Filter by who paid" className={row}>
        {chip(payer === allValue, () => setPayer(allValue), allValue, "Anyone")}
        {travelers.map((t, i) =>
          chip(
            payer === t.id,
            () => setPayer(t.id),
            t.id,
            <>
              <Avatar name={t.name} index={i} className="size-6 text-[10px]" />
              {t.name}
            </>,
            `Paid by ${t.name}`,
          ),
        )}
        {chip(payer === noneValue, () => setPayer(noneValue), noneValue, "Payer not set")}
      </div>
    </div>
  );
}
