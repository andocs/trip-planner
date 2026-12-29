"use client";

import { CalendarPlus, ChevronDown, CircleCheck, CircleHelp, EllipsisVertical, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { use } from "react";
import { VoteMenu } from "@/components/board/vote-buttons";
import { PreviewContext } from "@/components/looks/preview-context";
import { VOTE_LABEL, type VoteValue } from "@/lib/drafts";
import { cn } from "@/lib/utils";

const BTN = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full text-[13px] font-bold transition-transform active:scale-[0.96]";
const PRIMARY = "bg-teal text-teal-ink";
const PLAIN = "bg-surface-2 text-fg hover:bg-line";
const ITEM = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-bold outline-none data-[highlighted]:bg-surface-2";
const VOTE_ICON = { in: ThumbsUp, maybe: CircleHelp, pass: ThumbsDown } as const;

/** The draft card's Vote, Add to itinerary and Confirm place, in the account's actions look. */
export function CardActions({
  look,
  name,
  value,
  onVote,
  onConfirm,
  onAddStop,
  inItinerary,
  lowThumb,
}: {
  look: string;
  name: string;
  value: VoteValue | null;
  onVote: (v: VoteValue | null) => void;
  onConfirm: () => void;
  onAddStop: () => void;
  inItinerary?: string;
  /** Thumb Toggle: sit lower when the card's top right corner is already taken. */
  lowThumb?: boolean;
}) {
  const preview = use(PreviewContext);
  const vote = { value, onVote, label: `Your vote on ${name}` };
  const Cal = inItinerary ? Plus : CalendarPlus;
  const addName = inItinerary ? `Already in the itinerary (${inItinerary}). Add again` : undefined;

  const add = (className: string) => (
    <button type="button" onClick={onAddStop} aria-label={addName} className={cn(BTN, PRIMARY, "px-3 whitespace-nowrap", className)}>
      <Cal className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
      {inItinerary ? "Add again" : "Add to itinerary"}
    </button>
  );
  const confirmIcon = (
    <button type="button" onClick={onConfirm} aria-label="Confirm place" title="Confirm place" className={cn(BTN, PLAIN, "w-11 shrink-0")}>
      <CircleCheck className="size-[18px]" aria-hidden />
    </button>
  );
  const more = (Icon: typeof Plus, className: string) => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger aria-label={`More actions for ${name}`} className={cn(BTN, "w-11 shrink-0", className)}>
        <Icon className="size-[18px]" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" side="top" sideOffset={8} className="z-[60] min-w-48 rounded-[calc(18px*var(--rs,1))] bg-surface p-1.5 shadow-float">
          <DropdownMenu.Label className="px-3 py-1 text-xs font-bold text-fg-muted">Your vote</DropdownMenu.Label>
          {(["in", "maybe", "pass"] as VoteValue[]).map((v) => {
            const VoteIcon = VOTE_ICON[v];
            return (
              <DropdownMenu.CheckboxItem key={v} checked={value === v} onCheckedChange={() => onVote(value === v ? null : v)} className={cn(ITEM, value === v && "bg-teal-tint text-teal")}>
                <VoteIcon className="size-4" strokeWidth={2.8} aria-hidden />
                {VOTE_LABEL[v]}
              </DropdownMenu.CheckboxItem>
            );
          })}
          <DropdownMenu.Item onSelect={onConfirm} className={ITEM}>
            <CircleCheck className="size-4" aria-hidden />
            Confirm place
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );

  if (look === "icons")
    return (
      <div className="flex justify-center gap-2.5">
        <VoteMenu {...vote} iconOnly tip="Vote" triggerClassName="pl-tip relative size-[46px]" />
        <button type="button" onClick={onAddStop} aria-label={addName ?? "Add to itinerary"} data-tip={inItinerary ? "Add again" : "Add to itinerary"} className={cn(BTN, PRIMARY, "pl-tip relative size-[46px]")}>
          <Cal className="size-[18px]" aria-hidden />
        </button>
        <button type="button" onClick={onConfirm} aria-label="Confirm place" data-tip="Confirm place" className={cn(BTN, PLAIN, "pl-tip relative size-[46px]")}>
          <CircleCheck className="size-[18px]" aria-hidden />
        </button>
      </div>
    );
  if (look === "menu")
    return (
      <div className="flex gap-2">
        {add("min-w-0 flex-1")}
        {more(EllipsisVertical, PLAIN)}
      </div>
    );
  if (look === "split")
    return (
      <div className="flex gap-0.5">
        {add("min-w-0 flex-1 rounded-r-none")}
        {more(ChevronDown, cn(PRIMARY, "rounded-l-none brightness-90"))}
      </div>
    );
  if (look === "hover")
    return (
      <div data-show={preview || undefined} className="pl-acts-hover flex flex-wrap gap-1.5 rounded-[calc(24px*var(--rs,1))] p-2">
        <VoteMenu {...vote} triggerClassName="min-h-11 px-3.5 text-[13px]" />
        {add("flex-1")}
        {confirmIcon}
      </div>
    );
  if (look === "thumb")
    return (
      <div className="pl-acts-thumb flex gap-2">
        <span className={cn("absolute right-3 z-[6] rounded-full bg-surface shadow-float", lowThumb ? "top-14" : "top-3")}>
          <VoteMenu {...vote} iconOnly triggerClassName="size-[46px]" />
        </span>
        {add("min-w-0 flex-1")}
        {confirmIcon}
      </div>
    );
  // Soft Pills
  return (
    <div className="grid grid-cols-2 gap-2">
      <VoteMenu {...vote} triggerClassName="min-h-11 w-full px-3 text-[13px]" />
      {add("min-w-0")}
      <button type="button" onClick={onConfirm} className={cn(BTN, "col-span-2 text-teal hover:bg-teal-tint")}>
        <CircleCheck className="size-4" aria-hidden />
        Confirm place
      </button>
    </div>
  );
}
