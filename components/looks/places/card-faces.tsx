"use client";

import { BedDouble, ExternalLink, Landmark, Utensils } from "lucide-react";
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

/** The Postcard, Stamp, Poster and Luggage Tag cards: the design on top; facts, votes and buttons below it. */
export function CardFace({
  look,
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
  look: string;
  idea: Idea;
  currency: string;
  place?: PlaceRef;
  images: ImageRow[];
  urlOf: (row: ImageRow) => string | null;
  onOpen: () => void;
  inItinerary?: string;
  votes: ReactNode;
  actions: ReactNode;
}) {
  const dropped = idea.decision === "dropped";
  const Icon = ICON[idea.kind];
  const kind = KIND_LABEL[idea.kind];
  const money = parseDetails(idea.kind, idea.details).currency ?? currency;
  const price = idea.price === null ? null : formatMoney(idea.price, money);
  const unit = idea.priceUnit === "night" ? "per night" : idea.priceUnit === "person" ? "per person" : "total";
  const priceText = price ? `${price} ${unit}` : "Price not set";
  const open = { type: "button" as const, "data-card-open": true, onClick: onOpen, "aria-label": `Open ${idea.name}` };

  const kindTag = (
    <span className="absolute top-2.5 left-2.5 z-[1] inline-flex min-h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-[13px] font-bold text-fg shadow-float">
      <Icon className="size-3.5" strokeWidth={2.4} aria-hidden />
      {kind}
    </span>
  );
  /** The photo when there is one, else the kind's icon on a tint. */
  const photo = (className: string) =>
    images.length > 0 ? (
      <CoverHero images={images} urlOf={urlOf} name={idea.name} tag={kindTag} className={cn(className, dropped && "opacity-80")} />
    ) : (
      <span className={cn("pl-face-photo relative grid place-items-center", className, dropped && "opacity-80")}>
        <Icon className="size-12" strokeWidth={1.5} aria-hidden />
        <span className="sr-only">No photo yet</span>
      </span>
    );
  const flags = (idea.dealBreaker || idea.decision !== "draft" || inItinerary) && (
    <span className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
      {idea.dealBreaker && <MustFlag />}
      {idea.decision === "confirmed" && <span className="inline-flex min-h-6 items-center rounded-full bg-teal-tint px-2.5 text-xs font-bold text-teal">Confirmed</span>}
      {dropped && <span className="inline-flex min-h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs font-bold text-fg">Dropped</span>}
      {inItinerary && (
        <span title={`Already in the itinerary: ${inItinerary}`} className="inline-flex min-h-6 items-center rounded-full bg-teal px-2.5 text-xs font-bold text-teal-ink">
          In itinerary
        </span>
      )}
    </span>
  );

  let face: ReactNode;
  if (look === "postcard")
    face = (
      <div data-lcat={idea.kind} className="pl-paper relative rounded-[calc(6px*var(--rs,1))] p-3 pb-3.5">
        <button {...open} className="block w-full text-left">
          {photo("aspect-[3/2]")}
        </button>
        <span className="pl-postage pointer-events-none absolute top-0.5 right-0.5 z-[2] w-[68px] px-2.5 pt-3 pb-2 text-center">
          <span className="pl-postage-in grid justify-items-center gap-0.5 py-1">
            <Icon className="size-5" aria-hidden />
            <small className="font-mono text-[9px] leading-tight font-bold">{price ?? `${money} —`}</small>
            <span className="sr-only">{priceText}</span>
          </span>
        </span>
        {idea.city && (
          <span className="pl-postmark pointer-events-none absolute top-6 right-14 z-[3] grid size-[60px] place-items-center rounded-full p-1.5 text-center font-mono text-[8px] leading-tight font-extrabold uppercase" aria-hidden>
            {idea.city}
          </span>
        )}
        <button type="button" data-card-open onClick={onOpen} className="mt-3 block w-full text-left">
          <h3 className="font-display text-[19px] leading-[1.1] font-extrabold">{idea.name}</h3>
          <span className="pl-ruled mt-1 block text-[13px]">{idea.city ? `${idea.city} · ${kind}` : kind}</span>
          {flags}
        </button>
      </div>
    );
  else if (look === "stamp")
    face = (
      <div data-lcat={idea.kind} className="pl-paper pl-perf p-[9px]">
        <button {...open} className="pl-perf-in block w-full p-2.5 pb-3 text-center">
          {photo("aspect-[4/3]")}
          <h3 className="mt-2.5 font-display text-base leading-[1.15] font-extrabold">{idea.name}</h3>
          <span className="pl-pol-muted mt-0.5 block font-mono text-[10px] font-bold tracking-widest uppercase">{idea.city ? `${idea.city} · ${kind}` : kind}</span>
          <span className="pl-pill mt-2 inline-block rounded-full px-3 py-0.5 font-mono text-[11px] font-extrabold">{priceText}</span>
          {flags}
        </button>
      </div>
    );
  else if (look === "poster")
    face = (
      <div data-lcat={idea.kind} className="pl-poster relative aspect-[4/5] overflow-hidden rounded-[calc(26px*var(--rs,1))]">
        <button {...open} className="absolute inset-0 block size-full text-left">
          {images.length > 0 ? (
            <CoverHero images={images} urlOf={urlOf} name={idea.name} tag={null} className={cn("pl-poster-img absolute inset-0 aspect-auto", dropped && "opacity-80")} />
          ) : (
            <span className="pl-poster-icon absolute inset-0 grid place-items-center">
              <Icon className="size-[84px]" strokeWidth={1.2} aria-hidden />
              <span className="sr-only">No photo yet</span>
            </span>
          )}
          <span className="pl-poster-shade pointer-events-none absolute inset-0 z-[1]" aria-hidden />
          <span className={cn("absolute inset-x-3.5 z-[2] flex items-center justify-between gap-2 font-mono text-xs font-bold", images.length > 1 ? "top-12" : "top-3.5")}>
            <span className="pl-poster-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-sans">
              <Icon className="size-4" aria-hidden />
              {kind}
            </span>
            <span className="pl-poster-chip rounded-full px-3 py-1.5">{priceText}</span>
          </span>
          <span className={cn("absolute inset-x-4 z-[2] block", images.length > 0 ? "bottom-10" : "bottom-4")}>
            <h3 className="font-display text-[21px] leading-[1.1] font-extrabold">{idea.name}</h3>
            {idea.city && <span className="block text-[13px]">{idea.city}</span>}
            {flags}
          </span>
        </button>
      </div>
    );
  else
    face = (
      <div data-lcat={idea.kind} className={cn("pl-tag relative overflow-hidden", dropped && "opacity-80")}>
        <span className="pl-tag-hole pointer-events-none absolute top-4 right-5 size-4 rounded-full" aria-hidden />
        <button {...open} className="block w-full text-left">
          <span className="pl-tag-top block py-4 pr-14 pl-5">
            <span className="block font-mono text-[10px] font-bold tracking-widest text-fg-muted uppercase">{idea.city ? "Destination" : "Type"}</span>
            <span className="block font-display text-2xl leading-[1.1] font-extrabold uppercase">{idea.city || kind}</span>
          </span>
          <span className="block px-5 pt-3.5 pb-4">
            <h3 className="mb-2.5 font-display text-[18px] leading-[1.15] font-extrabold">{idea.name}</h3>
            <span className="flex justify-between gap-2 text-[13px] text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <Icon className="size-4" aria-hidden />
                {kind}
              </span>
              <span className="font-mono font-bold">{priceText}</span>
            </span>
            {flags}
          </span>
        </button>
      </div>
    );

  return (
    <article aria-label={idea.name} className="press-card flex h-full flex-col gap-3 bg-none pt-3">
      {face}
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
