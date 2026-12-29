"use client";

import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { PayerFilters } from "@/components/looks/spend/payer-filters";
import { Select } from "@/components/ui/field";
import type { Row } from "@/lib/queries/table";

export const ALL = "__all";
export const NONE = "__none";

const FilterVariant = dynamic(() =>
  import("@/components/looks/spend/filter-variants").then((m) => m.FilterVariant),
);

/** The expense list's category and payer filters, in whichever look is picked. */
export function ExpenseFilters({
  expenses,
  travelers,
  categories,
  payer,
  setPayer,
  cat,
  setCat,
}: {
  /** All expenses, for the count on each chip. */
  expenses: Row<"expenses">[];
  travelers: Row<"travelers">[];
  categories: Row<"categories">[];
  payer: string;
  setPayer: (v: string) => void;
  cat: string;
  setCat: (v: string) => void;
}) {
  const look = useLook("spend");
  if (look.filters === "chips" || look.filters === "pills" || look.filters === "sticky")
    return (
      <FilterVariant
        variant={look.filters}
        expenses={expenses}
        travelers={travelers}
        categories={categories}
        allValue={ALL}
        noneValue={NONE}
        payer={payer}
        setPayer={setPayer}
        cat={cat}
        setCat={setCat}
      />
    );
  return look.filters === "avatars" ? (
    <PayerFilters
      travelers={travelers}
      categories={categories}
      allValue={ALL}
      noneValue={NONE}
      payer={payer}
      setPayer={setPayer}
      cat={cat}
      setCat={setCat}
    />
  ) : (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <Select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category" className="min-h-11 text-sm">
        <option value={ALL}>All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value={NONE}>Uncategorised</option>
      </Select>
      <Select value={payer} onChange={(e) => setPayer(e.target.value)} aria-label="Filter by who paid" className="min-h-11 text-sm">
        <option value={ALL}>Anyone paid</option>
        {travelers.map((t) => (
          <option key={t.id} value={t.id}>
            Paid by {t.name}
          </option>
        ))}
        <option value={NONE}>Payer not set</option>
      </Select>
    </div>
  );
}
