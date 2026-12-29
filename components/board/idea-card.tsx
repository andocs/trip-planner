"use client";

import {
  BedDouble,
  CalendarPlus,
  Check,
  CircleCheck,
  CircleHelp,
  Plus,
  ThumbsDown,
  ThumbsUp,
  Landmark,
  ExternalLink,
  MapPin,
  MessageCircle,
  Trash2,
  Undo2,
  Utensils,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { PolaroidCard } from "@/components/looks/places/polaroid-card";
import { Avatar } from "@/components/ui/avatar";
import { CoverHero } from "@/components/photos/cover-hero";
import { mapsLinkFor } from "@/lib/places/normalize";
import type { ImageRow } from "@/lib/queries/images";
import type { PlaceRef } from "@/lib/queries/places";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { KIND_LABEL, type Idea, type IdeaKind, type VoteValue } from "@/lib/drafts";
import { tally } from "@/lib/drafts";
import type { Comment, Vote } from "@/lib/queries/ideas";
import { cn } from "@/lib/utils";
import { IdeaChips, MustFlag } from "@/components/ideas/idea-chips";
import { parseDetails } from "@/lib/idea-details";
import { VoteMenu } from "./vote-buttons";

// The other card and actions looks load only for accounts that picked one.
const CardFace = dynamic(() => import("@/components/looks/places/card-faces").then((m) => m.CardFace));
const CardActions = dynamic(() => import("@/components/looks/places/card-actions").then((m) => m.CardActions));

export const KIND_ICON ={ stay: BedDouble, food: Utensils, sight: Landmark } as const;
const KIND_TINT: Record<IdeaKind, string> = {
  stay: "from-[color-mix(in_srgb,var(--chart-3)_30%,var(--surface))] to-[color-mix(in_srgb,var(--chart-1)_24%,var(--surface))]",
  food: "from-[color-mix(in_srgb,var(--chart-4)_30%,var(--surface))] to-[color-mix(in_srgb,var(--chart-2)_20%,var(--surface))]",
  sight:
    "from-[color-mix(in_srgb,var(--chart-1)_30%,var(--surface))] to-[color-mix(in_srgb,var(--chart-6)_26%,var(--surface))]",
};

/** The idea's cover photo when it has any, else a calm tinted tile (never a broken image). */
export function Hero({
  idea,
  images,
  urlOf,
  className,
}: {
  idea: Idea;
  images: ImageRow[];
  urlOf: (row: ImageRow) => string | null;
  className?: string;
}) {
  const Icon = KIND_ICON[idea.kind];
  const tag = (
    <span className="absolute top-2.5 left-2.5 z-[1] inline-flex min-h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-[13px] font-bold text-fg shadow-float">
      <Icon className="size-3.5" strokeWidth={2.4} aria-hidden />
      {KIND_LABEL[idea.kind]}
    </span>
  );
  if (images.length > 0)
    return <CoverHero images={images} urlOf={urlOf} name={idea.name} tag={tag} className={className} />;
  return (
    <div
      className={cn(
        "relative flex aspect-[21/9] flex-col items-center justify-center gap-1 bg-gradient-to-br text-fg-muted",
        KIND_TINT[idea.kind],
        className,
      )}
    >
      <span className="absolute top-2.5 left-2.5 inline-flex min-h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-[13px] font-bold text-fg shadow-float">
        <Icon className="size-3.5" strokeWidth={2.4} aria-hidden />
        {KIND_LABEL[idea.kind]}
      </span>
      <Icon className="size-8 opacity-70" strokeWidth={1.8} aria-hidden />
      <span className="text-[13px] font-bold">No photo yet</span>
    </div>
  );
}

export function PriceTag({ idea, currency }: { idea: Idea; currency: string }) {
  currency = parseDetails(idea.kind, idea.details).currency ?? currency;
  if (idea.price === null) return <span className="shrink-0 text-[13px] text-fg-muted">Price not set</span>;
  return (
    <span className="shrink-0 text-right font-mono text-sm font-bold tabular-nums">
      {formatMoney(idea.price, currency)}
      <small className="block text-xs font-medium text-fg-muted">
        {idea.priceUnit === "night" ? "per night" : idea.priceUnit === "person" ? "per person" : "total"}
      </small>
    </span>
  );
}

export function Tally({
  votes,
  commentCount,
  nameOf,
}: {
  votes: Vote[];
  commentCount: number;
  nameOf: (userId: string) => string;
}) {
  const t = tally(votes);
  const ins = votes.filter((v) => v.value === "in");
  if (t.total === 0 && commentCount === 0) return <p className="min-h-8 text-[13px] text-fg-muted">No votes yet</p>;
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
      {ins.length > 0 && (
        <span className="flex" aria-hidden>
          {ins.slice(0, 4).map((v, i) => (
            <Avatar
              key={v.id}
              name={nameOf(v.user_id)}
              className={cn("size-7 text-xs ring-2 ring-surface", i > 0 && "-ml-1.5")}
            />
          ))}
        </span>
      )}
      <span className="inline-flex gap-3 text-[13px] font-bold">
        <span className="inline-flex items-center gap-1 text-teal">
          <Check className="size-3.5" strokeWidth={3} aria-hidden />
          <span className="sr-only">In: </span>
          {t.in}
        </span>
        <span className="inline-flex items-center gap-1 text-warn-text">
          <CircleHelp className="size-3.5" strokeWidth={2.6} aria-hidden />
          <span className="sr-only">Maybe: </span>
          {t.maybe}
        </span>
        <span className="inline-flex items-center gap-1 text-fg-muted">
          <X className="size-3.5" strokeWidth={3} aria-hidden />
          <span className="sr-only">Pass: </span>
          {t.pass}
        </span>
      </span>
      <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-bold text-fg-muted">
        <MessageCircle className="size-4" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">Comments: </span>
        {commentCount}
      </span>
    </div>
  );
}

/** The votes as one tight group (thumbs up, maybe, thumbs down, each with its number in its colour), the comments apart at the right. */
export function VoteCounts({ votes, commentCount }: { votes: Vote[]; commentCount: number }) {
  const t = tally(votes);
  const item = (Icon: typeof Check, n: number, tone: string, word: string) => (
    <span className={cn("inline-flex min-h-5 items-center gap-1 px-2.5 first:pl-0", n === 0 ? "text-fg-muted opacity-60" : tone)}>
      <Icon className="size-4" strokeWidth={2.6} aria-hidden />
      <span className="sr-only">{word}: </span>
      {n}
    </span>
  );
  return (
    <div className="flex items-center justify-between gap-3 text-[13px] font-extrabold tabular-nums">
      <div className="flex items-center [&>*+*]:border-l [&>*+*]:border-line-strong">
        {item(ThumbsUp, t.in, "text-teal", "In")}
        {item(CircleHelp, t.maybe, "text-warn-text", "Maybe")}
        {item(ThumbsDown, t.pass, "text-danger", "Pass")}
      </div>
      <span className="inline-flex min-h-5 items-center gap-1.5 text-fg-muted">
        <MessageCircle className="size-4" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">Comments: </span>
        {commentCount}
      </span>
    </div>
  );
}

export function IdeaCard({
  idea,
  currency,
  votes,
  comments,
  myVote,
  canEdit,
  place,
  images,
  urlOf,
  onOpen,
  onVote,
  onConfirm,
  onRestore,
  onAddStop,
  inItinerary,
  onDelete,
  row,
}: {
  idea: Idea;
  currency: string;
  votes: Vote[];
  comments: Comment[];
  myVote: VoteValue | null;
  canEdit: boolean;
  nameOf: (userId: string) => string;
  place?: PlaceRef;
  images: ImageRow[];
  urlOf: (row: ImageRow) => string | null;
  onOpen: () => void;
  onVote: (v: VoteValue | null) => void;
  onConfirm: () => void;
  onRestore: () => void;
  onAddStop: () => void;
  /** "Day 2" when this place already has a stop on the itinerary. */
  inItinerary?: string;
  /** Dropped ideas only: delete it for good (the board asks first). */
  onDelete?: () => void;
  /** The List layout: one row per place, always today's card. */
  row?: boolean;
}) {
  const dropped = idea.decision === "dropped";
  const look = useLook("places");
  const face = row ? "current" : (look.card ?? "current");
  const polaroid = face === "polaroid";
  const actionsLook = look.actions ?? "current";
  const voteCounts = <VoteCounts votes={votes} commentCount={comments.length} />;
  const actions = dropped ? (
    canEdit && (
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="min-w-0 flex-1" onClick={onRestore}>
          <Undo2 className="size-[18px]" aria-hidden />
          Restore to drafts
        </Button>
        {onDelete && (
          <Button variant="danger" size="icon" aria-label={`Delete ${idea.name}`} title="Delete for good" onClick={onDelete}>
            <Trash2 className="size-[18px]" aria-hidden />
          </Button>
        )}
      </div>
    )
  ) : canEdit && idea.decision === "draft" && actionsLook !== "current" ? (
    <CardActions
      look={actionsLook}
      name={idea.name}
      value={myVote}
      onVote={onVote}
      onConfirm={onConfirm}
      onAddStop={onAddStop}
      inItinerary={inItinerary}
      lowThumb={face === "poster" || images.length > 1 || (face === "current" && !row && Boolean(inItinerary))}
    />
  ) : canEdit && idea.decision === "draft" ? (
    <div className={cn("space-y-2.5", face === "current" && "border-t border-border pt-3.5")}>
      <div className="grid grid-cols-2 gap-2.5">
        <VoteMenu large value={myVote} onVote={onVote} label={`Your vote on ${idea.name}`} />
        <Button
          variant="outline"
          size="sm"
          className="min-h-12 min-w-0 px-3 text-[13px]"
          aria-label={inItinerary ? `Already in the itinerary (${inItinerary}). Add again` : undefined}
          onClick={onAddStop}
        >
          {inItinerary ? <Plus className="size-4" strokeWidth={2.6} aria-hidden /> : <CalendarPlus className="size-4" aria-hidden />}
          {inItinerary ? "Add again" : "Add to itinerary"}
        </Button>
      </div>
      <Button variant="secondary" size="sm" className="min-h-12 w-full text-[13px]" onClick={onConfirm}>
        <CircleCheck className="size-4" aria-hidden />
        Confirm place
      </Button>
    </div>
  ) : (
    <div className={cn(face === "current" && "border-t border-border pt-3.5")}>
      <VoteMenu large value={myVote} onVote={onVote} label={`Your vote on ${idea.name}`} />
    </div>
  );
  if (polaroid)
    return (
      <PolaroidCard
        idea={idea}
        currency={currency}
        place={place}
        images={images}
        urlOf={urlOf}
        onOpen={onOpen}
        inItinerary={inItinerary}
        votes={voteCounts}
        actions={actions}
      />
    );
  if (face !== "current")
    return (
      <CardFace
        look={face}
        idea={idea}
        currency={currency}
        place={place}
        images={images}
        urlOf={urlOf}
        onOpen={onOpen}
        inItinerary={inItinerary}
        votes={voteCounts}
        actions={actions}
      />
    );
  return (
    <article
      aria-label={idea.name}
      className={cn("press-card flex h-full overflow-hidden rounded-[calc(20px*var(--rs,1))] bg-surface shadow-card", row ? "flex-row" : "flex-col")}
    >
      <div className={cn("relative", row && "w-[110px] shrink-0 sm:w-[190px]")}>
        <button type="button" data-card-open onClick={onOpen} className={cn("block w-full text-left", row && "h-full")} aria-label={`Open ${idea.name}`}>
          <Hero idea={idea} images={images} urlOf={urlOf} className={cn(dropped && "opacity-80", row && "aspect-auto h-full min-h-[130px]")} />
        </button>
        {inItinerary && (
          <span
            title={`Already in the itinerary: ${inItinerary}`}
            className={cn(
              "pointer-events-none absolute right-2.5 z-[2] inline-flex min-h-7 items-center gap-1.5 rounded-full bg-teal px-2.5 text-[13px] font-bold text-teal-ink shadow-float",
              row ? "bottom-2.5" : "top-2.5",
            )}
          >
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
            In itinerary
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 pt-3.5">
        <button
          type="button"
          data-card-open
          onClick={onOpen}
          className={cn("flex flex-col gap-2.5 text-left", dropped && "opacity-80")}
        >
          <span className="flex items-start justify-between gap-3">
            <h3 className="font-display text-[19px] leading-[1.1] font-extrabold tracking-tight text-balance">
              {idea.name}
            </h3>
            <PriceTag idea={idea} currency={currency} />
          </span>
          <span className="-mt-1 flex flex-wrap items-center gap-1.5 text-sm text-fg-muted">
            {idea.city && (
              <>
                <MapPin className="size-[15px]" strokeWidth={2.4} aria-hidden />
                {idea.city}
              </>
            )}
            {idea.dealBreaker && <MustFlag />}
            {idea.decision === "confirmed" && (
              <span className="inline-flex min-h-6 items-center rounded-full bg-teal-tint px-2.5 text-xs font-bold text-teal">
                Confirmed
              </span>
            )}
            {dropped && (
              <span className="inline-flex min-h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs font-bold text-fg">
                Dropped
              </span>
            )}
          </span>
          <IdeaChips idea={idea} currency={currency} />
        </button>
        {voteCounts}
        {place && (
          <a
            href={mapsLinkFor(place.place_id)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-bold text-teal"
          >
            <ExternalLink className="size-4" strokeWidth={2.4} aria-hidden />
            Open in Google Maps
          </a>
        )}
        <div className="mt-auto">{actions}</div>
      </div>
    </article>
  );
}
