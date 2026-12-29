"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { LookOverride, useLook } from "@/components/look";
import { byCheckIn, StayCard, StayList, StaySummary, StaysTop, useStayPhotos } from "@/components/plan/stays";
import { AddStayMenu } from "@/components/plan/add-stay-menu";
import { EditOnly, useTrip } from "@/components/trip-gate";
import { localISODate } from "@/lib/calc";
import { useStays } from "@/lib/queries/stays";
import { useClientValue } from "@/lib/use-client-value";
import { tripDays } from "./coverage";
import { StaysTitle } from "./title";
import { TripNights } from "./trip-nights";

const CoverageLook = dynamic(() => import("./coverage-looks").then((m) => m.CoverageLook));

const noop = () => {};

function Header() {
  const { data: stays = [] } = useStays(byCheckIn);
  const own = useLook("stays").header !== "current" && stays.length > 0;
  return (
    <div className="space-y-4">
      {!own && <StaysTitle />}
      <StaysTop
        stays={stays}
        add={
          <EditOnly>
            <AddStayMenu onChoose={noop} />
          </EditOnly>
        }
      />
    </div>
  );
}

function Summary() {
  const { data: stays = [] } = useStays(byCheckIn);
  return stays.length > 0 ? <StaySummary stays={stays} /> : null;
}

/** Today's page has no nights coverage, so the summary stands above it to show where the coverage goes (or does not). */
function Coverage() {
  const trip = useTrip();
  const { data: stays = [] } = useStays(byCheckIn);
  const { coverage } = useLook("stays");
  const active = stays.filter((s) => s.status !== "Cancelled");
  const days = coverage !== "current" ? tripDays(trip.start_date, trip.end_date, active) : [];
  return (
    <div className="space-y-4">
      {stays.length > 0 && <StaySummary stays={stays} />}
      {days.length === 0 ? null : coverage === "segments" || coverage === "gantt" || coverage === "gaps" ? (
        <CoverageLook look={coverage} days={days} stays={active} onFind={noop} />
      ) : (
        <TripNights days={days} />
      )}
    </div>
  );
}

/** One real card, preferring a stay that is still on. It shows both the card look and the status look. */
function Card() {
  const { data: stays = [] } = useStays(byCheckIn);
  const photos = useStayPhotos();
  const today = useClientValue(() => localISODate(), null);
  const stay = stays.find((s) => s.status !== "Cancelled") ?? stays[0];
  if (!stay) return null;
  return (
    // The list layout always draws today's card, which would make every card option look the same here.
    <LookOverride page="stays" part="layout" id="current">
      <ul className="grid gap-4">
        <StayCard stay={stay} photos={photos} today={today} onOpen={noop} />
      </ul>
    </LookOverride>
  );
}

function Layout() {
  const { data: stays = [] } = useStays(byCheckIn);
  const photos = useStayPhotos();
  const today = useClientValue(() => localISODate(), null);
  return <StayList stays={stays.slice(0, 3)} photos={photos} today={today} onOpen={noop} />;
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("stays"). */
export const previews: Record<string, ComponentType> = {
  header: Header,
  summary: Summary,
  coverage: Coverage,
  card: Card,
  status: Card,
  layout: Layout,
};
