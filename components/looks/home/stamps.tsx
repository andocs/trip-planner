"use client";

import { ExternalLink } from "lucide-react";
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

/** Home stops, "Passport Stamps": the same stops, in order, each as a round stamp. */
export function StampStops({ className }: { className?: string }) {
  const { data: dests = [], isPending } = useRows("destinations", bySort);
  const preview = use(PreviewContext);
  if (isPending) return <Skeleton className={cn("h-32", className)} />;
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
        <ol className="mt-2 flex flex-wrap justify-around gap-3.5 py-1.5">
          {(preview ? dests.slice(0, 3) : dests).map((d, i) => (
            <li key={d.id} className="lk-passport">
              <span className="line-clamp-2 max-w-[86px] font-mono text-[11px] leading-tight font-extrabold tracking-wider break-words uppercase">
                {d.city}
              </span>
              <span className="font-display text-[28px] leading-none font-extrabold" aria-hidden>
                {i + 1}
              </span>
              <span className="font-mono text-[9px] font-bold tracking-widest uppercase">
                {d.nights} {d.nights === 1 ? "night" : "nights"}
              </span>
              {d.country && <span className="sr-only">{d.country}</span>}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
