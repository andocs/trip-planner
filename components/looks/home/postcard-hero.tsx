"use client";

import { Plane } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCountdown } from "@/components/home/dashboard";
import { useTrip } from "@/components/trip-gate";
import { Board } from "@/components/ui/flap-digits";
import { inPlan, localISODate, tripLength } from "@/lib/calc";
import { arrivalDayOffset } from "@/lib/flights";
import { formatDateRange, formatDay, formatTime } from "@/lib/format";
import { joinNames } from "@/lib/home";
import { dateOfItem, isStop } from "@/lib/itinerary";
import { useRows } from "@/lib/queries/table";
import { useClientValue } from "@/lib/use-client-value";

/** The next flight still to take, and the first timed activity after it. Null until the browser knows today. */
export function useNextLeg() {
  const trip = useTrip();
  const flights = useRows("flights").data;
  const items = useRows("itinerary_items").data;
  const today = useClientValue(() => localISODate(), null);
  if (!today) return null;
  const flight = (flights ?? [])
    .filter((f) => inPlan(f.status) && f.status !== "Done" && (f.departs_at ?? "").slice(0, 10) >= today)
    .sort((a, b) => (a.departs_at ?? "").localeCompare(b.departs_at ?? ""))[0];
  if (!flight?.departs_at) return null;
  const after = flight.departs_at.slice(0, 16);
  const then = (items ?? [])
    .filter((i) => isStop(i) && !i.tentative && i.at_time && i.source_table !== "flights")
    .map((i) => ({ item: i, at: `${dateOfItem(i, trip.start_date) ?? ""}T${i.at_time!.slice(0, 5)}` }))
    .filter((x) => x.at > after)
    .sort((a, b) => a.at.localeCompare(b.at))[0]?.item;
  return { flight, departs: flight.departs_at, then };
}

/**
 * Home hero, "Postcard": the route map in a paper frame, the countdown as a stamp and the next flight on a strip.
 * The map is passed in as a child, so a preview can hand it a stand-in.
 */
export function PostcardHero({
  map,
  chrome,
  travelers,
}: {
  map: ReactNode;
  /** Controls that sit on the map (the phone's trip chip and settings button). */
  chrome?: ReactNode;
  travelers: { name: string }[];
}) {
  const trip = useTrip();
  const { big, small } = useCountdown();
  const next = useNextLeg();
  const len = tripLength(trip.start_date, trip.end_date);
  const meta = [
    trip.start_date ? formatDateRange(trip.start_date, trip.end_date) : null,
    travelers.length ? joinNames(travelers.map((t) => t.name)) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const lands = next?.flight.arrives_at;
  const plusDays = next && lands ? arrivalDayOffset(next.departs, lands) : 0;

  return (
    <section aria-label="Route" className="lk-postcard -mx-2 -mt-4 lg:mx-0 lg:mt-0">
      <div className="relative isolate h-[450px] overflow-hidden rounded-[calc(4px*var(--rs,1))] bg-[var(--sea)] lg:h-[500px]">
        <div className="absolute inset-0 z-0">{map}</div>
        <div className="lk-wash" aria-hidden />
        {chrome}
        <div className="pointer-events-none absolute top-[76px] left-[18px] z-10 max-w-[60%] text-[var(--accent-ink)] lg:top-7 lg:left-[34px]">
          {len && (
            <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-board-digit uppercase lg:text-xs">
              Trip · {len} days
            </p>
          )}
          <h1 className="my-1.5 font-display text-[30px] leading-none font-extrabold tracking-tight break-words lg:text-[58px]">
            {trip.name}
          </h1>
          {meta && <p className="text-[12.5px] lg:text-sm">{meta}</p>}
        </div>
        <div className="lk-stamp">
          <div className="relative z-10 flex flex-col items-center gap-1">
            {/^\d+$/.test(big) ? (
              <>
                <Board value={big} />
                <span className="sr-only">{big}</span>
              </>
            ) : (
              <span className="font-display text-[28px] leading-none font-extrabold">{big}</span>
            )}
            <span className="max-w-28 text-center font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
              {small}
            </span>
          </div>
        </div>
        {next && (
          <div className="lk-hero-board">
            <div className="min-w-0 flex-1 px-4 py-2.5 lg:px-[22px] lg:py-3.5">
              <p className="lk-frame-label">NEXT UP · {formatDay(next.departs.slice(0, 10))}</p>
              <p className="flex items-center gap-2 font-display text-lg leading-tight font-extrabold lg:text-xl">
                {next.flight.from_code || "???"}
                <Plane className="lk-frame-accent size-5 shrink-0" aria-hidden />
                <span className="sr-only">to</span>
                {next.flight.to_code || "???"}
              </p>
              <p className="truncate text-xs">
                {[
                  next.flight.flight_no,
                  next.departs.length >= 16 ? `departs ${formatTime(next.departs.slice(11, 16))}` : null,
                  lands && lands.length >= 16
                    ? `lands ${formatTime(lands.slice(11, 16))}${plusDays > 0 ? ` +${plusDays}` : ""}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {next.then && (
              <div className="hidden max-w-[34%] min-w-0 flex-col justify-center px-[22px] py-3.5 lg:flex">
                <p className="lk-frame-label">THEN</p>
                <p className="truncate font-display text-lg leading-tight font-extrabold">{next.then.activity}</p>
                <p className="text-xs">{formatTime(next.then.at_time)}</p>
              </div>
            )}
            <Link
              href="/flights"
              className="lk-frame-accent mr-3 inline-flex min-h-11 shrink-0 items-center self-center text-sm font-bold lg:mr-[22px]"
            >
              Open flight
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
