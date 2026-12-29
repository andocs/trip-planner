"use client";

import { Plane } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RouteMap, useCountdown } from "@/components/home/dashboard";
import { useNextLeg } from "@/components/looks/home/postcard-hero";
import { useTrip } from "@/components/trip-gate";
import { Board } from "@/components/ui/flap-digits";
import { daysToGo, localISODate, tripLength } from "@/lib/calc";
import { arrivalDayOffset } from "@/lib/flights";
import { formatDateRange, formatDay, formatTime } from "@/lib/format";
import { joinNames } from "@/lib/home";
import { useClientValue } from "@/lib/use-client-value";

export type HeroLook = "stage" | "band" | "pass" | "split" | "poster" | "timeline" | "hud";

/** The room the title and the docked board take from the map, per look: [top, bottom] on desktop, then on phones. */
const INSETS: Record<HeroLook, [number, number, number, number]> = {
  stage: [160, 170, 180, 190],
  band: [40, 40, 40, 40],
  pass: [160, 48, 130, 40],
  split: [48, 48, 40, 40],
  poster: [240, 160, 200, 200],
  timeline: [150, 230, 170, 250],
  hud: [160, 170, 180, 200],
};

/** The trip as a ribbon of days, today marked. Decorative: the countdown says the same in words. */
function Ribbon() {
  const trip = useTrip();
  const today = useClientValue(localISODate, null);
  const len = tripLength(trip.start_date, trip.end_date);
  if (!len || !today) return null;
  const c = daysToGo(today, trip.start_date, trip.end_date);
  const days = Array.from({ length: len }, (_, i) => ({ label: `D${i + 1}`, now: c.kind === "during" && c.n === i + 1 }));
  if (c.kind === "before") days.unshift({ label: "Now", now: true });
  const step = Math.ceil(days.length / 8);
  return (
    <div className="lk-hx-ribbon" aria-hidden>
      {days.map((d, i) => (
        <span key={d.label} className={d.now ? "is-now" : undefined}>
          <b>{d.now || i % step === 0 ? d.label : "\u00a0"}</b>
          <i />
        </span>
      ))}
    </div>
  );
}

/**
 * Home hero, every look that draws one panel over (or beside) the route map with a departure board. The looks differ
 * only in app/looks/home.css.
 */
export function HeroVariant({
  look,
  chrome,
  travelers,
}: {
  look: HeroLook;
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
  const [top, bottom, phoneTop, phoneBottom] = INSETS[look];

  return (
    <section aria-label="Route" className={`lk-hx lk-hx-${look} -mx-4 -mt-4 lg:mx-0 lg:mt-0`}>
      <div className="lk-hx-box">
        <div className="lk-hx-map">
          <RouteMap
            bottomInset={bottom}
            insets={{
              desktop: { top, right: 48, bottom, left: 48 },
              phone: { top: phoneTop, right: 24, bottom: phoneBottom, left: 24 },
            }}
          />
        </div>
        <div className="lk-hx-wash" aria-hidden />
        {chrome}
        <div className="lk-hx-head">
          {len && <p className="lk-hx-eyebrow">Trip · {len} days</p>}
          <h1 className="lk-hx-title">{trip.name}</h1>
          {meta && <p className="text-[13px] lg:text-sm">{meta}</p>}
        </div>
        {look === "timeline" && <Ribbon />}
        <div className="lk-hx-board">
          <div className="lk-hx-cell lk-hx-count">
            {/^\d+$/.test(big) ? (
              <>
                <Board value={big} size={look === "poster" ? "lg" : "md"} />
                <span className="sr-only">{big}</span>
              </>
            ) : (
              <span className="font-display text-[28px] leading-none font-extrabold">{big}</span>
            )}
            <span className="lk-hx-label max-w-24">{small}</span>
          </div>
          {next && (
            <div className="lk-hx-cell lk-hx-next">
              <p className="lk-hx-label">NEXT UP · {formatDay(next.departs.slice(0, 10))}</p>
              <p className="flex items-center gap-2 font-display text-lg leading-tight font-extrabold lg:text-xl">
                {next.flight.from_code || "???"}
                <Plane className="lk-hx-accent size-5 shrink-0" aria-hidden />
                <span className="sr-only">to</span>
                {next.flight.to_code || "???"}
              </p>
              <p className="text-xs">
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
          )}
          {next?.then && (
            <div className="lk-hx-cell lk-hx-then">
              <p className="lk-hx-label">THEN</p>
              <p className="truncate font-display text-lg leading-tight font-extrabold">{next.then.activity}</p>
              <p className="text-xs">{formatTime(next.then.at_time)}</p>
            </div>
          )}
          {next && (
            <Link href="/flights" className="lk-hx-link">
              Open flight
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
