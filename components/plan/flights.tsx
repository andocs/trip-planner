"use client";

import { ArrangeKebab, ArrangeProvider, Board } from "@/components/arrange/arrange";
import { useLook } from "@/components/look";
import { StripHeader } from "@/components/looks/flights/strip-header";
import { routeSummary } from "@/components/looks/flights/summary";
import { TicketRows } from "@/components/looks/flights/ticket-rows";
import { BoardingPass, LayoverPill } from "@/components/plan/boarding-pass";
import { EmptyText } from "@/components/view-only-banner";
import { Fragment } from "react";
import { ExternalLink, Plane, Plus } from "lucide-react";
import { EditOnly, useTrip } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SwipeRow } from "@/components/ui/swipe-row";
import { inPlan, plannedTotal } from "@/lib/calc";
import { groupFlights, groupLead, layoverBetween, pickPatches, type FlightGroup } from "@/lib/flights";
import { formatDay, formatMoney } from "@/lib/format";
import { useFlightRefs } from "@/lib/queries/flights";
import { useDeleteRow, useRows, useUpdateRow, type Row } from "@/lib/queries/table";
import { cn, safeHref } from "@/lib/utils";
import { useSheet } from "@/lib/use-sheet";
import dynamic from "next/dynamic";

/* The other looks load only when picked. */
const MoreHeader = dynamic(() => import("@/components/looks/flights/more-headers"));
const LegLabel = dynamic(() => import("@/components/looks/flights/leg-labels"));
const TransferLook = dynamic(() => import("@/components/looks/flights/transfer-looks"));

/** Form sheets load on first open, keeping zod / react-hook-form / vaul out of the page's initial JS. */
const FlightSheet = dynamic(() => import("./flight-sheets").then((m) => m.FlightSheet), { ssr: false });
const TransferSheet = dynamic(() => import("./flight-sheets").then((m) => m.TransferSheet), { ssr: false });
export { FlightSheet };

type Flight = Row<"flights">;
type Transfer = Row<"transfers">;

export const byDeparture = (a: Flight, b: Flight) =>
  (a.departs_at ?? "9").localeCompare(b.departs_at ?? "9") || a.created_at.localeCompare(b.created_at);

/** The top of the flights list: today's heading and fares, or one of the header looks. All carry the Add button. */
export function FlightsHeader({ flights, onAdd }: { flights: Flight[]; onAdd: () => void }) {
  const trip = useTrip();
  const look = useLook("flights");
  // Only flights in the plan count: of several options for one leg, the pick is Planned and the rest are Maybe.
  const total = plannedTotal(flights, (f) => f.fare);
  // The header looks summarise flights, so with none yet (or while loading) today's header is shown.
  const custom = look.header !== "current" && flights.length > 0;
  const add = (
    <EditOnly>
      <Button className="shadow-float" onClick={onAdd}>
        <Plus className="size-4" aria-hidden />
        Add
      </Button>
    </EditOnly>
  );
  if (custom) {
    const summary = {
      ...routeSummary(groupFlights(flights)),
      count: flights.length,
      fares: formatMoney(total, trip.home_currency),
      add,
    };
    return look.header === "strip" ? <StripHeader {...summary} /> : <MoreHeader variant={look.header} {...summary} />;
  }
  return (
    <div className="flex items-center justify-between gap-2">
      <div>
        <h2 className="font-display text-xl font-extrabold tracking-tight">Flights</h2>
        {flights.length > 0 && (
          <p className="mt-0.5 text-sm text-fg-muted">Fares {formatMoney(total, trip.home_currency)}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {add}
        <ArrangeKebab />
      </div>
    </div>
  );
}

/** The heading over the flights of one leg: its label, the airports, the date and how many options there are. */
export function LegHeading({ group: g }: { group: FlightGroup<Flight> }) {
  const look = useLook("flights");
  const options = g.items.length > 1;
  if (look.label !== "current" && look.label !== "gradient") return <LegLabel variant={look.label} group={g} />;
  return (
    <li className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 pt-2">
      {g.label && (
        <span
          className={cn(
            "font-mono text-xs font-bold tracking-[0.1em] text-fg-muted uppercase",
            look.label === "gradient" && "lk-label-gradient",
          )}
        >
          {g.label}
        </span>
      )}
      <h3 className="font-display text-base font-extrabold tracking-tight">
        {g.from || "???"} to {g.to || "???"}
      </h3>
      {g.date && <span className="text-sm text-fg-muted">{formatDay(g.date, "MMM d")}</span>}
      {options && <span className="text-sm font-semibold text-fg-muted">{g.items.length} options</span>}
    </li>
  );
}

export function Flights() {
  return (
    <ArrangeProvider>
      <FlightsPage />
    </ArrangeProvider>
  );
}

function FlightsPage() {
  const { data: flights = [], isPending } = useRows("flights", byDeparture);
  const { byFlight } = useFlightRefs();
  const update = useUpdateRow("flights", "flight");
  const sheet = useSheet<Flight>();
  const groups = groupFlights(flights);
  // Legs joined by a layover stay together; on a wide screen each such journey is a column.
  const journeys: { group: FlightGroup<Flight>; layover: ReturnType<typeof layoverBetween> }[][] = [];
  groups.forEach((group, i) => {
    // A connection between two legs is judged on the flight each stands for (the pick, else the first).
    const layover = i === 0 ? null : layoverBetween(groupLead(groups[i - 1]), groupLead(group));
    if (layover) journeys[journeys.length - 1].push({ group, layover });
    else journeys.push([{ group, layover }]);
  });
  // The sticky bar sits outside the section, so it stays on screen past the last pass too.
  const sticky = useLook("flights").header === "sticky" && flights.length > 0;

  const header = <FlightsHeader flights={flights} onAdd={sheet.openAdd} />;
  const legs = (
    <>
      {isPending ? (
        <Skeleton className="h-48 rounded-[calc(22px*var(--rs,1))]" />
      ) : flights.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-9 text-center">
          <Plane className="size-10 text-fg-muted" strokeWidth={1.8} aria-hidden />
          <h3 className="font-display text-2xl font-extrabold tracking-tight">No flights yet</h3>
          <p className="max-w-[40ch] text-fg-muted">
            <EmptyText>
              Add a flight and it becomes a boarding pass: route, times, terminal, gate and seat in one place. Prices
              count toward your planned budget.
            </EmptyText>
          </p>
          <EditOnly>
            <Button onClick={sheet.openAdd}>
              <Plus className="size-[18px]" aria-hidden />
              Add a flight
            </Button>
          </EditOnly>
        </Card>
      ) : (
        <div className={cn("grid gap-4", journeys.length > 1 && "2xl:grid-cols-2 2xl:items-start")}>
          {journeys.map((legs) => (
            <ul key={legs[0].group.key} className="min-w-0 space-y-4">
              {legs.map(({ group: g, layover }) => {
                const options = g.items.length > 1;
                return (
                  <Fragment key={g.key}>
                    {layover && <LayoverPill minutes={layover.minutes} airport={layover.airport} />}
                    {(g.label || options) && <LegHeading group={g} />}
                    {g.items.map((f) => (
                      <li key={f.id}>
                        <BoardingPass
                          flight={f}
                          bookingRef={byFlight.get(f.id)?.booking_ref ?? null}
                          onOpen={() => sheet.openEdit(f)}
                          onStatus={(status) => update.mutate({ id: f.id, patch: { status } })}
                          pick={
                            options
                              ? {
                                  picked: inPlan(f.status),
                                  onPick: () => {
                                    for (const p of pickPatches(g, f.id))
                                      update.mutate({ id: p.id, patch: { status: p.status as Flight["status"] } });
                                  },
                                }
                              : undefined
                          }
                        />
                      </li>
                    ))}
                  </Fragment>
                );
              })}
            </ul>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-4">
      <Board
        name="flights"
        cards={[
          { id: "flights", label: "Flights", node: <section aria-label="Flights">{legs}</section> },
          { id: "transfers", label: "Transfers", node: <Transfers /> },
        ]}
      >
        {(slot) => (
          <>
            {sticky && header}
            <div className="space-y-3.5">
              {!sticky && header}
              {slot("flights")}
            </div>
            {slot("transfers")}
          </>
        )}
      </Board>
      {sheet.mounted && <FlightSheet sheet={sheet} />}
    </div>
  );
}

/** `limit` is for the Settings preview, which shows only the first few rows. */
export function Transfers({ limit }: { limit?: number }) {
  const { data: transfers = [], isPending } = useRows("transfers");
  const shown = transfers.slice(0, limit);
  const remove = useDeleteRow("transfers", "transfer");
  const sheet = useSheet<Transfer>();
  const look = useLook("flights").transfers;

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <CardTitle>Transfers</CardTitle>
        {look !== "current" && transfers.length > 0 && (
          <span className="mr-auto text-[13px] text-fg-muted">
            {transfers.length} {transfers.length === 1 ? "transfer" : "transfers"}
          </span>
        )}
        <EditOnly>
          <Button size="sm" variant="secondary" onClick={sheet.openAdd}>
            <Plus className="size-4" aria-hidden />
            Add
          </Button>
        </EditOnly>
      </div>
      {isPending ? (
        <Skeleton className="mt-3 h-20" />
      ) : transfers.length === 0 ? (
        <p className="py-3 text-sm text-fg-muted">Buses, trains, airport pickups between your stops.</p>
      ) : look === "tickets" ? (
        <TicketRows transfers={shown} onOpen={sheet.openEdit} onDelete={(t) => remove(t, t.route)} />
      ) : look !== "current" ? (
        <TransferLook variant={look} transfers={shown} onOpen={sheet.openEdit} onDelete={(t) => remove(t, t.route)} />
      ) : (
        <ul className="mt-2 space-y-1 lg:grid lg:grid-cols-2 lg:space-y-0 lg:gap-x-4">
          {shown.map((t) => {
            const href = safeHref(t.link);
            return (
              <SwipeRow
                key={t.id}
                className="lg:border-b lg:border-border"
                label={`${t.route}. Edit`}
                onOpen={() => sheet.openEdit(t)}
                onSwipeDelete={() => remove(t, t.route)}
                trailing={
                  href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={(e) => e.stopPropagation()}
                      className="grid size-11 shrink-0 place-items-center rounded-full text-teal hover:bg-surface-2"
                      aria-label={`Open link for ${t.route} (new tab)`}
                    >
                      <ExternalLink className="size-5" aria-hidden />
                    </a>
                  )
                }
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t.route}</span>
                  <span className="block truncate text-sm text-fg-muted">
                    {[t.provider, t.cost_text].filter(Boolean).join(" · ") || "No details yet"}
                  </span>
                </span>
              </SwipeRow>
            );
          })}
        </ul>
      )}
      {sheet.mounted && <TransferSheet sheet={sheet} />}
    </Card>
  );
}
