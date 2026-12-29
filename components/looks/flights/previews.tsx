"use client";

import type { ComponentType } from "react";
import { useLook } from "@/components/look";
import { BoardingPass } from "@/components/plan/boarding-pass";
import { byDeparture, FlightsHeader, LegHeading, Transfers } from "@/components/plan/flights";
import { inPlan } from "@/lib/calc";
import { groupFlights } from "@/lib/flights";
import { useFlightRefs } from "@/lib/queries/flights";
import { useRows } from "@/lib/queries/table";
import { FlightsTitle } from "./title";

const noop = () => {};

function Header() {
  const { data: flights = [] } = useRows("flights", byDeparture);
  const custom = useLook("flights").header !== "current" && flights.length > 0;
  return (
    <div className="space-y-4">
      {!custom && <FlightsTitle />}
      <FlightsHeader flights={flights} onAdd={noop} />
    </div>
  );
}

/** A trip with a single leg has no label on the page; "Outbound" stands in so the two looks can be told apart. */
function Label() {
  const { data: flights = [] } = useRows("flights", byDeparture);
  return (
    <ul className="space-y-4">
      {groupFlights(flights)
        .slice(0, 2)
        .map((g) => (
          <LegHeading key={g.key} group={{ ...g, label: g.label ?? "Outbound" }} />
        ))}
    </ul>
  );
}

/** One real boarding pass. It shows both the pass look and the details look. */
function Pass() {
  const { data: flights = [] } = useRows("flights", byDeparture);
  const { byFlight } = useFlightRefs();
  const groups = groupFlights(flights);
  const group = groups.find((g) => g.items.some((f) => f.status !== "Cancelled")) ?? groups[0];
  if (!group) return null;
  const f = group.items.find((x) => inPlan(x.status)) ?? group.items[0];
  return (
    <BoardingPass
      flight={f}
      bookingRef={byFlight.get(f.id)?.booking_ref ?? null}
      onOpen={noop}
      onStatus={noop}
      pick={group.items.length > 1 ? { picked: inPlan(f.status), onPick: noop } : undefined}
    />
  );
}

function TransfersPreview() {
  return <Transfers limit={2} />;
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("flights"). */
export const previews: Record<string, ComponentType> = {
  header: Header,
  label: Label,
  pass: Pass,
  details: Pass,
  transfers: TransfersPreview,
};
