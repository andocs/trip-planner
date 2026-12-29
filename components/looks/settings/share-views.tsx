"use client";

import { Copy, Eye, Link2Off, RefreshCw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const NOTE =
  "Show the plan to someone without an account: the itinerary, flights and stays. They can't change anything, and prices, notes and booking numbers are never shown.";

/** The view-only link card in its other looks: a switch, the shown / never shown lists, or a compact row. */
export function ShareView({
  kind,
  link,
  state,
  creating,
  stopping,
  onCreate,
  onCopy,
  onShare,
  onReplace,
  onStop,
}: {
  kind: "switch" | "lists" | "row";
  link: string;
  state: "checking" | "failed" | "off" | "on";
  creating: boolean;
  stopping: boolean;
  onCreate: () => void;
  onCopy: () => void;
  /** Left out where the browser has no share sheet. */
  onShare?: () => void;
  onReplace: () => void;
  onStop: () => void;
}) {
  const status =
    state === "checking" ? (
      <p className="mt-3 text-sm text-fg-muted">Checking…</p>
    ) : state === "failed" ? (
      <p className="mt-3 text-sm text-danger" role="alert">
        Couldn&apos;t check the link. Reload and try again.
      </p>
    ) : null;

  const linkBlock = state === "on" && (
    <>
      <input
        readOnly
        value={link}
        aria-label="View-only link"
        onFocus={(e) => e.currentTarget.select()}
        className="mt-3 block min-h-11 w-full truncate rounded-[calc(14px*var(--rs,1))] bg-surface-2 px-3 font-mono text-sm"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={onCopy}>
          <Copy className="size-4" aria-hidden />
          Copy link
        </Button>
        {onShare && (
          <Button variant="secondary" onClick={onShare}>
            <Share2 className="size-4" aria-hidden />
            Share
          </Button>
        )}
        <Button variant="ghost" disabled={creating} onClick={onReplace}>
          <RefreshCw className="size-4" aria-hidden />
          New link
        </Button>
        {kind !== "switch" && (
          <Button variant="ghost" className="text-danger" disabled={stopping} onClick={onStop}>
            <Link2Off className="size-4" aria-hidden />
            Stop sharing
          </Button>
        )}
      </div>
    </>
  );

  const create = (className: string, label: string) =>
    state === "off" && (
      <Button className={className} disabled={creating} onClick={onCreate} aria-label="Create a view-only link">
        <Eye className="size-4" aria-hidden />
        {label}
      </Button>
    );

  if (kind === "switch")
    return (
      <Card>
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <CardTitle>View-only link</CardTitle>
            <p className="mt-1 text-sm text-fg-muted">{NOTE}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state === "on"}
            aria-label="Share a view-only link"
            disabled={state === "checking" || state === "failed" || creating || stopping}
            onClick={state === "on" ? onStop : onCreate}
            className="grid h-11 w-14 shrink-0 place-items-center disabled:opacity-50"
          >
            <span className={cn("relative h-8 w-14 rounded-full", state === "on" ? "bg-teal" : "bg-line-strong")}>
              <span
                className={cn(
                  "absolute top-1 left-1 size-6 rounded-full bg-surface transition-transform motion-reduce:transition-none",
                  state === "on" && "translate-x-6",
                )}
              />
            </span>
          </button>
        </div>
        {status}
        {linkBlock}
      </Card>
    );

  if (kind === "lists")
    return (
      <Card>
        <CardTitle>View-only link</CardTitle>
        <div className="mt-3 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 text-sm">
          {[
            { title: "They see", items: ["Itinerary", "Flights", "Stays"], tone: "var(--teal)" },
            { title: "Never shown", items: ["Prices", "Notes", "Booking numbers"], tone: "var(--accent-text)" },
          ].map((col) => (
            <div
              key={col.title}
              className="min-w-0 rounded-[calc(20px*var(--rs,1))] p-3.5"
              style={{ background: `color-mix(in srgb, ${col.tone} 12%, var(--surface))` }}
            >
              <h3 className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase">{col.title}</h3>
              <ul className="mt-2 space-y-1 font-semibold break-words">
                {col.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {status}
        {create("mt-3", "Create a view-only link")}
        {linkBlock}
      </Card>
    );

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-[1_1_12rem]">
          <CardTitle>View-only link</CardTitle>
          <p className="mt-1 text-sm text-fg-muted">Itinerary, flights and stays only. No prices, notes or booking numbers.</p>
        </div>
        {create("ml-auto", "Create")}
      </div>
      {status}
      {linkBlock}
    </Card>
  );
}
