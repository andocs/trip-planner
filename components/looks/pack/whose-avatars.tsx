"use client";

import { Avatar } from "@/components/ui/avatar";

/** "Avatars" filter: everyone, or one person's avatar. */
export function WhoseAvatars({
  people,
  allValue,
  value,
  onChange,
}: {
  people: string[];
  allValue: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="group" aria-label="Filter by whose" className="flex flex-wrap items-center gap-1.5">
      <button type="button" className="pk-pill" aria-pressed={value === allValue} onClick={() => onChange(allValue)}>
        All
      </button>
      {people.map((p, i) => (
        <button
          key={p}
          type="button"
          className="pk-pill pk-pill-avatar"
          aria-pressed={value === p}
          aria-label={p}
          title={p}
          onClick={() => onChange(p)}
        >
          <Avatar name={p} index={i} className="size-9 text-xs" />
        </button>
      ))}
    </div>
  );
}
