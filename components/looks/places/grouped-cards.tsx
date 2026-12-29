"use client";

import { Fragment, type ReactNode } from "react";
import type { Idea } from "@/lib/drafts";

const GROUPS = [
  { kind: "food", label: "Food" },
  { kind: "sight", label: "Sights" },
  { kind: "stay", label: "Stays" },
] as const;

/** The Grouped layout: a heading per type, inside the same grid. Types with nothing to show have no heading. */
export function GroupedCards({ ideas, card }: { ideas: Idea[]; card: (idea: Idea) => ReactNode }) {
  return GROUPS.map((g) => {
    const mine = ideas.filter((i) => i.kind === g.kind);
    if (mine.length === 0) return null;
    return (
      <Fragment key={g.kind}>
        <h2 className="col-span-full mt-2 flex items-center gap-3 font-display text-[22px] font-extrabold">
          <span data-lcat={g.kind} className="pl-group-dot size-3 rounded-full" aria-hidden />
          {g.label}
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[13px] text-fg-muted">{mine.length}</span>
        </h2>
        {mine.map(card)}
      </Fragment>
    );
  });
}
