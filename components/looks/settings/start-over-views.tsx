"use client";

import { Archive, Plus } from "lucide-react";
import { AlertDialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Start over in its other looks. Rendered inside StartOver's AlertDialog.Root, which owns the confirmation. */
export function StartOverView({
  kind,
  tripName,
  pending,
  onNew,
}: {
  kind: "danger" | "two" | "quiet";
  tripName: string;
  pending: boolean;
  onNew: () => void;
}) {
  const newNote = <>Plan another trip alongside this one. &ldquo;{tripName}&rdquo; is not changed.</>;
  const endNote = <>Archives &ldquo;{tripName}&rdquo; and moves everyone to a fresh trip, after you confirm.</>;

  if (kind === "two")
    return (
      <Card>
        <CardTitle className="mb-3">Start over</CardTitle>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
          <button type="button" aria-label="New trip" onClick={onNew} className="flex min-w-0 flex-col items-start gap-1.5 rounded-[calc(22px*var(--rs,1))] bg-teal-tint p-4 text-left">
            <Plus className="size-6 text-teal" aria-hidden />
            <span className="font-display font-extrabold">New trip</span>
            <span className="text-xs break-words text-fg-muted">{newNote}</span>
          </button>
          <AlertDialog.Trigger asChild>
            <button
              type="button"
              aria-label="Start a new trip"
              disabled={pending}
              className="flex min-w-0 flex-col items-start gap-1.5 rounded-[calc(22px*var(--rs,1))] bg-danger-tint p-4 text-left disabled:opacity-50"
            >
              <Archive className="size-6 text-danger" aria-hidden />
              <span className="font-display font-extrabold">Start a new trip</span>
              <span className="text-xs break-words text-fg-muted">{endNote}</span>
            </button>
          </AlertDialog.Trigger>
        </div>
      </Card>
    );

  const danger = kind === "danger";
  return (
    <Card className={cn(danger && "bg-danger-tint")}>
      <div className={cn(!danger && "flex flex-wrap items-center gap-x-2")}>
        <CardTitle className={cn(!danger && "mr-auto")}>Start over</CardTitle>
        {danger && (
          <p className="mt-1 text-sm break-words text-fg-muted">
            {newNote} Starting a new trip archives it and moves everyone to a fresh one.
          </p>
        )}
        <div className={cn("flex flex-wrap gap-2", danger && "mt-3")}>
          <Button variant={danger ? "secondary" : "ghost"} className={cn(!danger && "px-2 text-teal")} onClick={onNew}>
            {danger && <Plus className="size-4" aria-hidden />}
            New trip
          </Button>
          <AlertDialog.Trigger asChild>
            <Button
              variant={danger ? "secondary" : "ghost"}
              className={cn(danger ? "bg-accent text-accent-ink hover:bg-accent/90" : "px-2 text-danger")}
              disabled={pending}
            >
              {danger && <Archive className="size-4" aria-hidden />}
              Start a new trip
            </Button>
          </AlertDialog.Trigger>
        </div>
      </div>
    </Card>
  );
}
