"use client";

import { ArrowUpDown, CalendarPlus, Check, ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { ProgressBar } from "@/components/looks/itinerary/progress-bar";
import { EditOnly } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CategoryMenu } from "./category-menu";

/* The other toolbar looks, loaded only when one is picked. */
const ToolbarSummary = dynamic(() => import("@/components/looks/itinerary/toolbar-summary").then((m) => m.ToolbarSummary), {
  loading: () => <div className="min-w-0 flex-[1_1_320px]" />,
});
const SUMMARY_LOOKS = ["ring", "tiles", "sticky", "line"];

/** Above the list: how much is done, and the editor's Reorder and Add buttons. */
export function ItineraryToolbar({
  done,
  total,
  missing,
  days,
  nothing,
  reorder,
  onReorder,
  onAdd,
}: {
  done: number;
  total: number;
  /** Stops without a map position. */
  missing: number;
  /** Days with something on them. */
  days: number;
  /** Nothing on the itinerary yet, so there is nothing to reorder. */
  nothing: boolean;
  reorder: boolean;
  onReorder: () => void;
  onAdd: (type?: string) => void;
}) {
  const look = useLook("itinerary");
  const summary = SUMMARY_LOOKS.includes(look.toolbar);
  return (
    <div
      className={cn(
        "mb-4 flex min-h-11 items-center justify-between gap-3",
        (look.toolbar === "bar" || summary) && "flex-wrap",
        look.toolbar === "sticky" && "it-toolbar-sticky",
      )}
    >
      {look.toolbar === "bar" ? (
        <ProgressBar done={done} total={total} missing={missing} />
      ) : summary ? (
        <ToolbarSummary look={look.toolbar} done={done} total={total} missing={missing} days={days} />
      ) : (
        <div className="min-w-0">
          <p className="text-sm font-bold text-fg-muted">{total ? `${done} of ${total} done` : "Nothing planned yet"}</p>
          {missing > 0 && (
            <p className="text-[13px] text-fg-muted">
              {missing} {missing === 1 ? "stop has" : "stops have"} no map position yet.
            </p>
          )}
        </div>
      )}
      <EditOnly>
        <div className="flex items-center gap-2">
          {!nothing && (
            <Button size="sm" variant={reorder ? "primary" : "secondary"} aria-pressed={reorder} onClick={onReorder}>
              {reorder ? <Check className="size-[18px]" strokeWidth={2.8} aria-hidden /> : <ArrowUpDown className="size-[18px]" aria-hidden />}
              {reorder ? "Done" : "Reorder"}
            </Button>
          )}
          {!reorder && (
            <CategoryMenu heading="Add which kind of activity?" align="end" onPick={onAdd}>
              <Button size="sm" variant="secondary">
                <CalendarPlus className="size-4" aria-hidden />
                Add
                <ChevronDown className="size-4" aria-hidden />
              </Button>
            </CategoryMenu>
          )}
        </div>
      </EditOnly>
    </div>
  );
}
