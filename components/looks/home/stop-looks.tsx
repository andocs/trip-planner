"use client";

import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { routeUrl } from "@/components/home/dashboard";
import { PreviewContext } from "@/components/looks/preview-context";
import { EditOnly } from "@/components/trip-gate";
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRows } from "@/lib/queries/table";
import { bySort } from "@/lib/use-sheet";
import { cn } from "@/lib/utils";

export type StopLook = "stepper" | "cards" | "pills" | "spine";

type Stop = { id: string; city: string; country: string | null; nights: number };

const nights = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;
const number = "grid shrink-0 place-items-center rounded-full font-mono font-extrabold";

function Stepper({ stops }: { stops: Stop[] }) {
  return (
    <ol className="mt-2 flex overflow-x-auto pb-1">
      {stops.map((d, i) => (
        <li key={d.id} className="lk-step flex min-w-24 flex-1 flex-col items-center gap-1 text-center">
          <span className={cn(number, "relative z-10 size-10 bg-teal text-teal-ink")} aria-hidden>
            {i + 1}
          </span>
          <span className="mt-1 text-[15px] font-bold break-words">{d.city}</span>
          {d.country && <span className="sr-only">{d.country}</span>}
          <span className="text-xs text-fg-muted">{nights(d.nights)}</span>
        </li>
      ))}
    </ol>
  );
}

const TINT = ["var(--chart-3)", "var(--chart-1)", "var(--chart-4)"];

function Cards({ stops }: { stops: Stop[] }) {
  return (
    <ol className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5">
      {stops.map((d, i) => (
        <li
          key={d.id}
          className="flex min-w-0 flex-col rounded-[calc(20px*var(--rs,1))] p-3.5"
          style={{ background: `color-mix(in srgb, ${TINT[i % TINT.length]} 15%, var(--surface))` }}
        >
          <span className="font-mono text-[11px] font-bold text-fg-muted" aria-hidden>
            {i + 1}
          </span>
          <span className="order-last text-[13px] break-words">{d.city}</span>
          <span className="font-display text-[34px] leading-tight font-extrabold">
            {d.nights}
            <span className="ml-1 text-xs font-bold text-fg-muted">{d.nights === 1 ? "night" : "nights"}</span>
          </span>
          {d.country && <span className="sr-only">{d.country}</span>}
        </li>
      ))}
    </ol>
  );
}

function Pills({ stops }: { stops: Stop[] }) {
  return (
    <ol className="mt-2 flex flex-wrap items-center gap-2">
      {stops.map((d, i) => (
        <li key={d.id} className="flex max-w-full items-center gap-2">
          {i > 0 && <ArrowRight className="size-3.5 shrink-0 text-fg-muted" aria-hidden />}
          <span className="flex min-w-0 items-center gap-2 rounded-full bg-surface-2 py-2 pr-3.5 pl-2 text-sm font-bold">
            <span className={cn(number, "size-[26px] bg-teal text-xs text-teal-ink")} aria-hidden>
              {i + 1}
            </span>
            <span className="truncate">{d.city}</span>
            {d.country && <span className="sr-only">{d.country}</span>}
            <span className="font-mono text-xs text-fg-muted" aria-hidden>
              {d.nights}
            </span>
            <span className="sr-only">{nights(d.nights)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Spine({ stops }: { stops: Stop[] }) {
  return (
    <ol className="mt-2">
      {stops.map((d, i) => (
        <li key={d.id} className="lk-spine flex min-h-14 items-center gap-3.5 py-2">
          <span className={cn(number, "relative z-10 size-9 bg-surface-2 text-sm ring-4 ring-surface")} aria-hidden>
            {i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-bold">{d.city}</span>
            {d.country && <span className="block truncate text-xs text-fg-muted">{d.country}</span>}
          </span>
          <span
            className="rounded-lg bg-board px-2.5 py-1 font-mono text-[15px] font-extrabold text-board-digit"
            aria-hidden
          >
            {d.nights}
          </span>
          <span className="sr-only">{nights(d.nights)}</span>
        </li>
      ))}
    </ol>
  );
}

const LOOKS = { stepper: Stepper, cards: Cards, pills: Pills, spine: Spine };

export function StopsVariant({ look, className }: { look: StopLook; className?: string }) {
  const { data: dests = [], isPending } = useRows("destinations", bySort);
  const preview = use(PreviewContext);
  if (isPending) return <Skeleton className={cn("h-32", className)} />;
  const Look = LOOKS[look];
  return (
    <Card className={cn("rounded-[calc(28px*var(--rs,1))] p-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <CardTitle>Stops</CardTitle>
        {dests.length > 1 && (
          <a
            href={routeUrl(dests)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-teal"
          >
            Open in Google Maps
            <ExternalLink className="size-4" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      {dests.length === 0 ? (
        <p className="py-2 text-sm text-fg-muted">
          <EditOnly>
            <Link href="/settings" className="font-bold text-teal underline">
              Add destinations
            </Link>{" "}
            to see your route on the map.
          </EditOnly>
        </p>
      ) : (
        <Look stops={preview ? dests.slice(0, 3) : dests} />
      )}
    </Card>
  );
}
