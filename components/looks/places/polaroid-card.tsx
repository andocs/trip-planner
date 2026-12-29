import { BedDouble, Check, ExternalLink, Landmark, MapPin, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { IdeaChips, MustFlag } from "@/components/ideas/idea-chips";
import { CoverHero } from "@/components/photos/cover-hero";
import { KIND_LABEL, type Idea } from "@/lib/drafts";
import { formatMoney } from "@/lib/format";
import { parseDetails } from "@/lib/idea-details";
import { mapsLinkFor } from "@/lib/places/normalize";
import type { ImageRow } from "@/lib/queries/images";
import type { PlaceRef } from "@/lib/queries/places";
import { cn } from "@/lib/utils";

const ICON = { stay: BedDouble, food: Utensils, sight: Landmark };

/** The Polaroid place card: photo, name, town and price on a taped print; facts, votes and buttons below it. */
export function PolaroidCard({
  idea,
  currency,
  place,
  images,
  urlOf,
  onOpen,
  inItinerary,
  votes,
  actions,
}: {
  idea: Idea;
  currency: string;
  place?: PlaceRef;
  images: ImageRow[];
  urlOf: (row: ImageRow) => string | null;
  onOpen: () => void;
  inItinerary?: string;
  /** The vote counts row and the buttons, the same as on today's card. */
  votes: ReactNode;
  actions: ReactNode;
}) {
  const dropped = idea.decision === "dropped";
  const Icon = ICON[idea.kind];
  const money = parseDetails(idea.kind, idea.details).currency ?? currency;
  const unit = idea.priceUnit === "night" ? "per night" : idea.priceUnit === "person" ? "per person" : "total";
  const kindTag = (
    <span className="absolute top-2.5 left-2.5 z-[1] inline-flex min-h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-[13px] font-bold text-fg shadow-float">
      <Icon className="size-3.5" strokeWidth={2.4} aria-hidden />
      {KIND_LABEL[idea.kind]}
    </span>
  );
  return (
    <article aria-label={idea.name} className="press-card flex h-full flex-col gap-3 pt-3">
      <div className="pl-pol relative rounded-[calc(3px*var(--rs,1))] p-3 pb-4">
        <span className="pl-tape pointer-events-none absolute -top-[11px] left-1/2 z-[3] h-[22px] w-[74px]" aria-hidden />
        <div className="relative">
          <button type="button" data-card-open onClick={onOpen} className="block w-full text-left" aria-label={`Open ${idea.name}`}>
            {images.length > 0 ? (
              <CoverHero images={images} urlOf={urlOf} name={idea.name} tag={kindTag} className={cn("aspect-square", dropped && "opacity-80")} />
            ) : (
              <span data-lcat={idea.kind} className={cn("pl-pol-photo relative grid aspect-square place-items-center", dropped && "opacity-80")}>
                {kindTag}
                <Icon className="size-14" strokeWidth={1.5} aria-hidden />
                <span className="sr-only">No photo yet</span>
              </span>
            )}
          </button>
          {inItinerary && (
            <span
              title={`Already in the itinerary: ${inItinerary}`}
              className="pointer-events-none absolute top-2.5 right-2.5 z-[2] inline-flex min-h-7 items-center gap-1.5 rounded-full bg-teal px-2.5 text-[13px] font-bold text-teal-ink shadow-float"
            >
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
              In itinerary
            </span>
          )}
        </div>
        <button type="button" data-card-open onClick={onOpen} className="mt-3 flex w-full flex-col items-center gap-1 text-center">
          <h3 className="font-display text-[18px] leading-[1.1] font-extrabold text-balance">{idea.name}</h3>
          <span className="pl-pol-muted flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px]">
            {idea.city && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" strokeWidth={2.4} aria-hidden />
                {idea.city}
              </span>
            )}
            <span className="font-mono font-bold tabular-nums">{idea.price === null ? "Price not set" : `${formatMoney(idea.price, money)} ${unit}`}</span>
          </span>
          <span className="flex flex-wrap items-center justify-center gap-1.5">
            {idea.dealBreaker && <MustFlag />}
            {idea.decision === "confirmed" && <span className="inline-flex min-h-6 items-center rounded-full bg-teal-tint px-2.5 text-xs font-bold text-teal">Confirmed</span>}
            {dropped && <span className="inline-flex min-h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs font-bold text-fg">Dropped</span>}
          </span>
        </button>
      </div>
      <IdeaChips idea={idea} currency={currency} className="justify-center" />
      {votes}
      {place && (
        <a href={mapsLinkFor(place.place_id)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 self-center text-sm font-bold text-teal">
          <ExternalLink className="size-4" strokeWidth={2.4} aria-hidden />
          Open in Google Maps
        </a>
      )}
      <div className="mt-auto">{actions}</div>
    </article>
  );
}
