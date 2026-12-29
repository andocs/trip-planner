"use client";

import { Lock, Plane, Star } from "lucide-react";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { airlineTone } from "@/components/looks/flights/airline-tone";
import { LogExpenseRow } from "@/components/plan/log-expense";
import { Button } from "@/components/ui/button";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { Board } from "@/components/ui/flap-digits";
import { StatusBadge, StatusChip } from "@/components/ui/status-chip";
import { arrivalDayOffset, flightMinutes, formatDuration, isIdeaStatus, MASKED_REF } from "@/lib/flights";
import { formatDay, formatMoney, formatTime } from "@/lib/format";
import { gmtLabel, zoneCity } from "@/lib/timezones";
import type { Status } from "@/lib/constants";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

type Flight = Row<"flights">;

const MoreDetails = dynamic(() => import("@/components/looks/flights/more-details"));

const time = (ts: string | null) => (ts && ts.length >= 16 ? formatTime(ts.slice(11, 16)) : "");

/** Decorative stripes only. It carries no data, is hidden from screen readers and is never meant to be scanned. */
function Stripes() {
  const widths = [2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2];
  let x = 0;
  const bars = widths.map((n, i) => {
    const bar = i % 2 === 0 ? <rect key={i} x={x} y={0} width={n * 1.6} height={40} /> : null;
    x += n * 1.6 + 1.2;
    return bar;
  });
  return (
    <svg
      className="h-9 w-full text-ink opacity-40"
      viewBox="0 0 120 40"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden
      focusable="false"
    >
      {bars}
    </svg>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="lk-pass-fact flex min-w-0 flex-col gap-0.5 rounded-xl bg-surface-2 p-2 lg:px-2.5">
      <dt className="font-mono text-xs font-bold tracking-[0.1em] text-fg-muted uppercase">{label}</dt>
      <dd
        className={cn(
          "truncate font-mono text-base font-bold tabular-nums",
          !value && "font-sans text-sm font-medium text-fg-muted",
        )}
      >
        {value || "Not set"}
      </dd>
    </div>
  );
}

/** "Chips" look for terminal / gate / seat. */
function Chips({ facts }: { facts: [label: string, value: string | null][] }) {
  return (
    <dl className="flex flex-wrap gap-2 px-[18px] pb-4 lg:px-6 lg:pb-5">
      {facts.map(([label, value]) => (
        <div key={label} className="lk-pass-fact inline-flex min-h-9 max-w-full items-baseline gap-2 rounded-full bg-surface-2 px-4 py-2">
          <dt className="lk-pass-label font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase">{label}</dt>
          <dd className="truncate font-mono text-sm font-bold tabular-nums">
            {value || (
              <>
                <span aria-hidden>—</span>
                <span className="sr-only">Not set</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A flight as a boarding pass: airline and number, big airport codes, the times, the date in board numerals, terminal /
 * gate / seat, and a tear-off stub with the booking reference, the fare and "Log as expense". Phone: stacked. Desktop:
 * side by side. The booking reference is for the owner only; viewers see it hidden and the database never sends it.
 */
/** "Manila · GMT+8" under a time: which clock that time is read on. */
function ZoneLine({ zone, at }: { zone: string; at: string | null }) {
  return (
    <span className="mt-0.5 block text-xs font-bold text-fg-muted">
      {zoneCity(zone)} · {gmtLabel(zone, at)}
    </span>
  );
}

export function BoardingPass({
  flight: f,
  bookingRef,
  onOpen,
  onStatus,
  pick,
}: {
  flight: Flight;
  /** The reference from flight_refs (owner only), if any. */
  bookingRef: string | null;
  onOpen: () => void;
  onStatus: (s: Status) => void;
  /** Set when this flight is one of several options for the same leg: `picked` = the one in the plan. */
  pick?: { picked: boolean; onPick: () => void };
}) {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const look = useLook("flights");
  const idea = isIdeaStatus(f.status);
  const cancelled = f.status === "Cancelled";
  const minutes = flightMinutes(f);
  const dep = time(f.departs_at);
  const arr = time(f.arrives_at);
  const plusDays = arrivalDayOffset(f.departs_at, f.arrives_at);
  const from = f.from_code?.trim() || "???";
  const to = f.to_code?.trim() || "???";
  const label = `${f.from_code ?? "?"} to ${f.to_code ?? "?"} ${f.flight_no ?? ""}`.trim();
  // Owners see the reference (from the owner-only flight_refs table); viewers only learn that one exists.
  const ref = bookingRef;
  const hidden = !canEdit && f.has_ref;

  const body = (
    <>
      <span className="flex items-center gap-2 pr-28 text-sm font-bold">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink text-ground" aria-hidden>
          <Plane className="size-4" strokeWidth={2.4} />
        </span>
        <span className="truncate">
          {f.airline || "Airline not set"}
          {f.flight_no && <span className="ml-1.5 font-mono tracking-wide tabular-nums">{f.flight_no}</span>}
        </span>
      </span>
      <span className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
        <span>
          <span
            className={cn(
              "lk-pass-code block font-display text-[44px] leading-[0.95] font-extrabold tracking-[0.02em] lg:text-[56px]",
              cancelled && "text-fg-muted line-through decoration-2",
            )}
          >
            {from}
          </span>
          <span
            className={cn(
              "mt-1.5 block font-mono text-lg font-bold tabular-nums",
              cancelled && "text-fg-muted line-through decoration-2",
            )}
          >
            {dep || "–:–"}
          </span>
          {f.dep_tz && <ZoneLine zone={f.dep_tz} at={f.departs_at} />}
        </span>
        <span
          className="flex min-w-0 flex-col items-center gap-1 text-xs font-bold text-fg-muted"
          aria-hidden={!minutes}
        >
          <span className="flex w-full items-center gap-1.5 text-ink">
            <i className="lk-pass-line h-0 flex-1 border-t-2 border-dashed border-line-strong" />
            <Plane className="size-5 shrink-0" strokeWidth={2.2} aria-hidden />
            <i className="lk-pass-line h-0 flex-1 border-t-2 border-dashed border-line-strong" />
          </span>
          {minutes ? <span className="text-[13px] font-bold tabular-nums">{formatDuration(minutes)}</span> : null}
          <span className="sr-only">{`${from} to ${to}${minutes ? `, ${formatDuration(minutes)}` : ""}`}</span>
        </span>
        <span className="text-right">
          <span
            className={cn(
              "lk-pass-code block font-display text-[44px] leading-[0.95] font-extrabold tracking-[0.02em] lg:text-[56px]",
              cancelled && "text-fg-muted line-through decoration-2",
            )}
          >
            {to}
          </span>
          <span
            className={cn(
              "mt-1.5 block font-mono text-lg font-bold tabular-nums",
              cancelled && "text-fg-muted line-through decoration-2",
            )}
          >
            {arr || "–:–"}
            {plusDays > 0 && <sup className="ml-0.5 text-xs font-bold text-fg-muted">+{plusDays}</sup>}
          </span>
          {f.arr_tz && <ZoneLine zone={f.arr_tz} at={f.arrives_at} />}
        </span>
      </span>
      {f.departs_at && (
        <span className="flex items-center gap-2 text-sm font-bold">
          <Board value={formatDay(f.departs_at, "d")} size="sm" />
          <span className="uppercase">{formatDay(f.departs_at, "MMM · EEE")}</span>
          {f.arrives_at && f.arrives_at.length >= 16 && (
            <span className="sr-only">{` ${dep} to ${arr}${plusDays ? ` plus ${plusDays} day` : ""}`}</span>
          )}
        </span>
      )}
    </>
  );

  return (
    <article
      aria-label={`${from} to ${to}, ${f.airline ?? "airline not set"} ${f.flight_no ?? ""}, ${f.status}`}
      className={cn(
        "press-card relative flex flex-col rounded-[calc(22px*var(--rs,1))] text-fg lg:flex-row",
        idea ? "bg-transparent ring-2 ring-line-strong ring-inset" : "bg-surface shadow-card",
        f.status === "Done" && "opacity-80",
        pick?.picked && !cancelled && "outline-[3px] outline-offset-2 outline-teal",
        look.pass !== "current" && `lk-pass-${look.pass}`,
      )}
      data-air={look.pass === "airline" ? airlineTone(f.airline, f.flight_no) : undefined}
    >
      <div className="lk-pass-main relative min-w-0 flex-1">
        {canEdit ? (
          <button
            type="button"
            data-card-open
            onClick={onOpen}
            aria-label={`${label}. Edit`}
            className="flex w-full flex-col gap-3.5 p-[18px] pb-4 text-left lg:px-6 lg:py-5"
          >
            {body}
          </button>
        ) : (
          <div className="flex flex-col gap-3.5 p-[18px] pb-4 lg:px-6 lg:py-5">{body}</div>
        )}
        <div className="lk-pass-status absolute top-3.5 right-3.5 lg:top-4 lg:right-5">
          {canEdit ? (
            <StatusChip status={f.status} label={`${f.from_code ?? "?"} to ${f.to_code ?? "?"}`} onChange={onStatus} />
          ) : (
            <StatusBadge status={f.status} />
          )}
        </div>
        {look.details === "chips" ? (
          <Chips facts={[["Terminal", f.terminal], ["Gate", f.gate], ["Seat", f.seat]]} />
        ) : look.details === "current" ? (
          <dl className="grid grid-cols-3 gap-1.5 px-[18px] pb-4 lg:gap-2 lg:px-6 lg:pb-5">
            <Fact label="Terminal" value={f.terminal} />
            <Fact label="Gate" value={f.gate} />
            <Fact label="Seat" value={f.seat} />
          </dl>
        ) : (
          <MoreDetails
            variant={look.details}
            facts={[["Terminal", f.terminal], ["Gate", f.gate], ["Seat", f.seat]]}
            onOpen={canEdit ? onOpen : undefined}
          />
        )}
      </div>

      {/* perforation, with a notch cut out at each end */}
      <div
        aria-hidden
        className="lk-pass-perf relative mx-[18px] shrink-0 border-t-2 border-dashed border-line-strong before:absolute before:-top-3 before:-left-[29px] before:size-[22px] before:rounded-full before:bg-ground before:content-[''] after:absolute after:-top-3 after:-right-[29px] after:size-[22px] after:rounded-full after:bg-ground after:content-[''] lg:mx-0 lg:my-[18px] lg:border-t-0 lg:border-l-2 lg:before:-top-[30px] lg:before:-left-3 lg:after:top-auto lg:after:right-auto lg:after:-bottom-[30px] lg:after:-left-3"
      />

      <div
        className={cn(
          "lk-pass-stub flex shrink-0 flex-col gap-3 p-[18px] pt-4 lg:w-[264px] lg:p-[22px]",
          look.pass === "board" && "dark lk-night",
        )}
      >
        {(ref || hidden || canEdit) && (
          <div className="flex flex-col gap-0.5">
            <span className="lk-pass-label font-mono text-xs font-bold tracking-[0.1em] text-fg-muted uppercase">
              Booking ref
            </span>
            {hidden ? (
              <>
                <span
                  className="inline-flex items-center gap-2 font-mono text-[22px] font-bold tracking-[0.14em] text-fg-muted"
                  aria-label="Hidden for viewers"
                >
                  <Lock className="size-[18px]" strokeWidth={2.4} aria-hidden />
                  {MASKED_REF}
                </span>
                <span className="text-xs text-fg-muted">Only the owner can see this.</span>
              </>
            ) : ref ? (
              <span className="font-mono text-[22px] font-bold tracking-[0.14em]">{ref}</span>
            ) : (
              <span className="text-[15px] text-fg-muted">Not added yet</span>
            )}
          </div>
        )}
        <Stripes />
        {f.fare !== null && (
          <p className="flex flex-col">
            <span className="text-xs text-fg-muted">Fare</span>
            <span className="font-mono text-[17px] font-bold tabular-nums">
              {formatMoney(f.fare, trip.home_currency)}
            </span>
          </p>
        )}
        {pick && !cancelled && (
          pick.picked ? (
            <p className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal px-3 text-sm font-bold text-teal-ink">
              <Star className="size-[18px] fill-current" aria-hidden />
              Taking this one
            </p>
          ) : (
            canEdit && (
              <Button variant="outline" onClick={pick.onPick} aria-label={`Make ${label} the pick`}>
                <Star className="size-[18px]" aria-hidden />
                Make this the pick
              </Button>
            )
          )
        )}
        <LogExpenseRow kind="flights" item={f} className="pb-0" />
      </div>
    </article>
  );
}

/** "Layover 2h 40m · SIN", drawn between two passes that connect. */
export function LayoverPill({ minutes, airport }: { minutes: number; airport: string }) {
  return (
    <li className="flex flex-col items-center" aria-label={`Layover ${formatDuration(minutes)} in ${airport}`}>
      <span aria-hidden className="h-3.5 border-l-2 border-dashed border-line-strong" />
      <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-surface-2 px-3.5 text-[13px] font-bold ring-[1.5px] ring-line-strong ring-inset">
        Layover {formatDuration(minutes)} · {airport}
      </span>
      <span aria-hidden className="h-3.5 border-l-2 border-dashed border-line-strong" />
    </li>
  );
}
