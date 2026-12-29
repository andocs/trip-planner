"use client";

/** "Owner Chips" filter (also used kept-on-screen as "Sticky Chips"): everyone, or one person by name. */
export function OwnerChips({
  people,
  total,
  allValue,
  value,
  onChange,
}: {
  people: string[];
  total?: number;
  allValue: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="group" aria-label="Filter by whose" className="flex min-w-0 flex-wrap items-center gap-1.5">
      <button type="button" className="pk-pill gap-2" aria-pressed={value === allValue} onClick={() => onChange(allValue)}>
        Everyone
        {total !== undefined && <span className="font-mono text-xs text-fg-muted">{total}</span>}
      </button>
      {people.map((p) => (
        <button key={p} type="button" className="pk-pill" aria-pressed={value === p} onClick={() => onChange(p)}>
          {p}
        </button>
      ))}
    </div>
  );
}
