"use client";

import { Avatar } from "@/components/ui/avatar";
import { Select } from "@/components/ui/field";
import type { Row } from "@/lib/queries/table";

/** Payer avatars as filter buttons, with the category dropdown beside them. */
export function PayerFilters({
  travelers,
  categories,
  allValue,
  noneValue,
  payer,
  setPayer,
  cat,
  setCat,
}: {
  travelers: Row<"travelers">[];
  categories: Row<"categories">[];
  allValue: string;
  noneValue: string;
  payer: string;
  setPayer: (v: string) => void;
  cat: string;
  setCat: (v: string) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Filter by who paid" className="flex flex-wrap items-center gap-1.5">
        <button type="button" className="sp-pill" aria-pressed={payer === allValue} onClick={() => setPayer(allValue)}>
          All
        </button>
        {travelers.map((t, i) => (
          <button
            key={t.id}
            type="button"
            className="sp-pill sp-pill-avatar"
            aria-pressed={payer === t.id}
            aria-label={`Paid by ${t.name}`}
            title={`Paid by ${t.name}`}
            onClick={() => setPayer(t.id)}
          >
            <Avatar name={t.name} index={i} className="size-9 text-xs" />
          </button>
        ))}
        <button type="button" className="sp-pill" aria-pressed={payer === noneValue} onClick={() => setPayer(noneValue)}>
          Payer not set
        </button>
      </div>
      <Select
        value={cat}
        onChange={(e) => setCat(e.target.value)}
        aria-label="Filter by category"
        className="min-h-11 w-auto min-w-40 flex-1 text-sm"
      >
        <option value={allValue}>All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value={noneValue}>Uncategorised</option>
      </Select>
    </div>
  );
}
