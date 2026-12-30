"use client";

import type { ComponentType } from "react";
import { BoardFilters } from "@/components/board/board-filters";
import { IdeaCard } from "@/components/board/idea-card";
import { PlacesGrid } from "@/components/board/places-grid";
import { PlacesHeader } from "@/components/looks/places/places-header";
import { useCanEdit, useTrip } from "@/components/trip-gate";
import { PageAdd } from "@/components/ui/page-add";
import { Skeleton } from "@/components/ui/skeleton";
import { itineraryUsage, usageLabel } from "@/lib/itinerary";
import type { Decision, Idea, VoteValue } from "@/lib/drafts";
import { useIdeas, usePeople, useSocial } from "@/lib/queries/ideas";
import { useImages, usePhotoUrls } from "@/lib/queries/images";
import { usePlaceRefs } from "@/lib/queries/places";
import { useRows } from "@/lib/queries/table";
import { useUser } from "@/lib/queries/trip";

/** Previews are inert, so nothing here is ever called. */
const noop = () => {};

function HeaderPreview() {
  const canEdit = useCanEdit();
  const { ideas } = useIdeas();
  return (
    <div className="space-y-4">
      <PlacesHeader ideas={ideas} action={ideas.length > 0 && <PageAdd label="Add idea" hint="N" />} tab="board" onTab={noop} discover={canEdit} />
    </div>
  );
}

function FiltersPreview() {
  const canEdit = useCanEdit();
  const { ideas } = useIdeas();
  const counts: Record<Decision, number> = { draft: 0, confirmed: 0, dropped: 0 };
  for (const i of ideas) counts[i.decision]++;
  return (
    <div className="space-y-3.5">
      <BoardFilters
        stacked
        decision="draft"
        onDecision={noop}
        counts={counts}
        kind="all"
        onKind={noop}
        ofKind={(k) => ideas.filter((i) => i.decision === "draft" && (k === "all" || i.kind === k)).length}
        sort="votes"
        onSort={noop}
        canEdit={canEdit}
      />
    </div>
  );
}

/** The real cards in the real grid. `layout` shows the desktop grid at half size; phones show their own width. */
function Cards({ count, layout }: { count: number; layout?: boolean }) {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const me = useUser().data?.id;
  const { ideas, isPending } = useIdeas();
  const { votesBy, commentsBy } = useSocial();
  const people = usePeople();
  const placeRefs = usePlaceRefs();
  const photos = useImages();
  const urlOf = usePhotoUrls();
  const usage = itineraryUsage(useRows("itinerary_items").data ?? [], trip.start_date);

  if (isPending) return <Skeleton className="h-72" />;
  // Drafts show the card with its buttons (and the alternate tilt); any other idea when there are no drafts.
  const drafts = ideas.filter((i) => i.decision === "draft");
  const shown = (drafts.length > 0 ? drafts : ideas).slice(0, count);
  const card = (idea: Idea, row: boolean) => (
    <IdeaCard
      key={idea.key}
      row={row}
      idea={idea}
      currency={trip.home_currency}
      votes={votesBy.get(idea.key) ?? []}
      comments={commentsBy.get(idea.key) ?? []}
      myVote={(votesBy.get(idea.key)?.find((v) => v.user_id === me)?.value as VoteValue | undefined) ?? null}
      canEdit={canEdit}
      nameOf={people.name}
      place={placeRefs.byIdea.get(idea.key)}
      images={photos.byIdea.get(idea.key) ?? []}
      urlOf={urlOf}
      onOpen={noop}
      onVote={noop}
      onConfirm={noop}
      onDelete={noop}
      onRestore={noop}
      onAddStop={noop}
      inItinerary={usageLabel(usage.get(idea.key))}
    />
  );
  if (layout)
    return (
      <div className="lg:w-[760px] lg:[zoom:0.5]">
        <PlacesGrid ideas={shown} card={card} />
      </div>
    );
  return <div className="grid gap-3.5 px-1.5">{shown.map((idea) => card(idea, false))}</div>;
}

const CardPreview = () => <Cards count={2} />;
const ActionsPreview = () => <Cards count={1} />;
const LayoutPreview = () => <Cards count={3} layout />;

/** One preview per built part of this page: it draws that part, reading its pick with useLook("places"). */
export const previews: Record<string, ComponentType> = {
  header: HeaderPreview,
  filters: FiltersPreview,
  layout: LayoutPreview,
  card: CardPreview,
  actions: ActionsPreview,
};
