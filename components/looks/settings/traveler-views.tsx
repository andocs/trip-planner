"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import type { Row } from "@/lib/queries/table";

type Traveler = Row<"travelers">;

/** Travelers as cards, an avatar stack, chips or a table. `chip` is today's Google / guest / editor badge. */
export function TravelerViews({
  kind,
  travelers,
  chip,
  onEdit,
  limit,
}: {
  kind: "cards" | "stack" | "chips" | "table";
  travelers: Traveler[];
  chip: (t: Traveler) => ReactNode;
  onEdit: (t: Traveler) => void;
  limit?: number;
}) {
  const shown = travelers.slice(0, limit);
  const props = (t: Traveler) => ({ type: "button" as const, onClick: () => onEdit(t), "aria-label": `Edit ${t.name}` });

  if (kind === "cards")
    return (
      <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
        {shown.map((t, i) => (
          <li key={t.id} className="min-w-0">
            <button {...props(t)} className="flex h-full w-full flex-col items-center gap-2 rounded-[calc(22px*var(--rs,1))] bg-surface-2 px-3 py-4 text-center">
              <Avatar name={t.name} index={i} className="size-16 text-xl" />
              <span className="max-w-full font-display text-[17px] font-extrabold break-words">{t.name}</span>
              {chip(t) ?? <span className="text-xs text-fg-muted">Traveler</span>}
            </button>
          </li>
        ))}
      </ul>
    );

  if (kind === "stack")
    return (
      <div className="mt-3">
        <div className="flex flex-wrap pl-2.5" aria-hidden>
          {shown.map((t, i) => (
            <Avatar key={t.id} name={t.name} index={i} className="-ml-2.5 size-11 ring-4 ring-surface" />
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-2">
          {shown.map((t) => (
            <li key={t.id} className="max-w-full min-w-0">
              <button {...props(t)} className="flex min-h-11 max-w-full min-w-11 items-center gap-1.5 rounded-full px-2 font-bold hover:bg-surface-2">
                <span className="truncate">{t.name}</span>
                {chip(t)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );

  if (kind === "chips")
    return (
      <ul className="mt-3 flex flex-wrap gap-2">
        {shown.map((t, i) => (
          <li key={t.id} className="max-w-full min-w-0">
            <button {...props(t)} className="flex min-h-11 max-w-full items-center gap-2 rounded-full bg-surface-2 py-1 pr-3 pl-1 font-bold">
              <Avatar name={t.name} index={i} className="size-9 text-xs" />
              <span className="truncate">{t.name}</span>
              {chip(t)}
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <table className="mt-3 w-full table-fixed text-sm">
      <thead>
        <tr className="text-left font-mono text-[10px] tracking-[0.14em] text-fg-muted uppercase">
          <th className="px-1 py-1.5 font-bold">Name</th>
          <th className="w-28 px-1 py-1.5 font-bold">Role</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {shown.map((t, i) => (
          <tr key={t.id}>
            <td>
              <button {...props(t)} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-1 text-left font-bold hover:bg-surface-2">
                <Avatar name={t.name} index={i} className="size-9 text-xs" />
                <span className="min-w-0 truncate">{t.name}</span>
              </button>
            </td>
            <td className="px-1 text-fg-muted">{chip(t) ?? "Traveler"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
