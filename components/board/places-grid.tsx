"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useLook } from "@/components/look";
import type { Idea } from "@/lib/drafts";
import { cn } from "@/lib/utils";

const GroupedCards = dynamic(() => import("@/components/looks/places/grouped-cards").then((m) => m.GroupedCards));

/** The Board's cards, arranged in the account's layout. `card` must set the card's key. */
export function PlacesGrid({ ideas, card, className }: { ideas: Idea[]; card: (idea: Idea, row: boolean) => ReactNode; className?: string }) {
  const layout = useLook("places").layout ?? "current";
  const render = (idea: Idea) => card(idea, layout === "list");
  return (
    <div className={cn("grid gap-3.5 lg:grid-cols-3 lg:gap-[18px] 2xl:grid-cols-5 min-[2200px]:grid-cols-6", layout !== "current" && `pl-grid-${layout}`, className)}>
      {layout === "grouped" ? <GroupedCards ideas={ideas} card={render} /> : ideas.map(render)}
    </div>
  );
}
