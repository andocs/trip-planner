"use client";

import type { ComponentType, ReactNode } from "react";
import { DaySplit, StayRow, StopCard, TIMELINE } from "@/components/plan/itinerary-entries";
import { ItineraryToolbar } from "@/components/plan/itinerary-toolbar";
import { useStopPlaces } from "@/components/plan/use-stop-places";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { itineraryProgress, tripLength } from "@/lib/calc";
import { dayTotals, groupDays, isStop, stayMarks } from "@/lib/itinerary";
import { freshCoords, usePlaceRefs } from "@/lib/queries/places";
import { useStays } from "@/lib/queries/stays";
import { useRows } from "@/lib/queries/table";

const noop = () => {};

/** The trip's days that have something on them, and the first stops, numbered as on the page. */
function useSample() {
  const trip = useTrip();
  const items = useRows("itinerary_items").data ?? [];
  const days = groupDays(items, trip.start_date, tripLength(trip.start_date, trip.end_date)).filter((g) => g.items.length > 0);
  const stops = days.flatMap((g) => g.items).filter(isStop);
  return { trip, items, days, stops };
}

/** The page's background, which the circles on the line are ringed with. */
function Ground({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl bg-ground p-3">{children}</div>;
}

/** Keeps the itinerary previews wrapped the same way; the chooser scales them to fit. */
function Scaled({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** The first `count` stop cards, as the list draws them. */
function Stops({ count }: { count: number }) {
  const { trip, stops } = useSample();
  const canEdit = useCanEdit();
  const { placeOfItem, imagesOf, urlOf } = useStopPlaces();
  return stops.slice(0, count).map((item, i) => {
    const idea = placeOfItem(item);
    return (
      <li key={item.id}>
        <StopCard
          item={item}
          number={i + 1}
          idea={idea}
          images={imagesOf(item, idea)}
          urlOf={urlOf}
          currency={trip.home_currency}
          canEdit={canEdit}
          compact={false}
          onOpen={noop}
          onEdit={noop}
          onDone={noop}
          onRemove={noop}
        />
      </li>
    );
  });
}

function DayHeader() {
  const { days } = useSample();
  return (
    <Ground>
      {days.slice(0, 2).map((g) => (
        <DaySplit key={g.day ?? "none"} group={g} totals={dayTotals(g.items)} />
      ))}
    </Ground>
  );
}

function Marker() {
  const { trip } = useSample();
  const stays = useStays().data ?? [];
  const mark = stayMarks(stays, trip.start_date).find((m) => m.kind === "in");
  return (
    <Ground>
      <Scaled>
        <ol className={TIMELINE}>
          {mark && (
            <li>
              <StayRow mark={mark} status={stays.find((s) => s.id === mark.stayId)?.status ?? ""} />
            </li>
          )}
          <Stops count={mark ? 1 : 2} />
        </ol>
      </Scaled>
    </Ground>
  );
}

function Card() {
  return (
    <Ground>
      <Scaled>
        <ol className={TIMELINE}>
          <Stops count={2} />
        </ol>
      </Scaled>
    </Ground>
  );
}

function Toolbar() {
  const { items, days } = useSample();
  const refs = usePlaceRefs();
  const progress = itineraryProgress(items);
  const missing = items.filter(
    (i) => isStop(i) && !i.tentative && !(i.source_table && i.source_id && freshCoords(refs.byIdea.get(`${i.source_table}:${i.source_id}`))),
  ).length;
  return (
    <Ground>
      <ItineraryToolbar done={progress.done} total={progress.total} missing={missing} days={days.filter((g) => g.day !== null).length} nothing={items.length === 0} reorder={false} onReorder={noop} onAdd={noop} />
    </Ground>
  );
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("itinerary"). */
export const previews: Record<string, ComponentType> = {
  dayhead: DayHeader,
  marker: Marker,
  card: Card,
  toolbar: Toolbar,
};
