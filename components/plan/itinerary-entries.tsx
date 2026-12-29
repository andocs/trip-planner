"use client";

import {
  ArrowUpRight,
  BedDouble,
  Bike,
  Bus,
  CalendarDays,
  Car,
  CircleCheck,
  Coffee,
  Footprints,
  Hourglass,
  Landmark,
  EllipsisVertical,
  LogIn,
  Pencil,
  Plane,
  Timer,
  Trash2,
  TriangleAlert,
  Train,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { CHIP_ICONS, MustFlag } from "@/components/ideas/idea-chips";
import { useLook } from "@/components/look";
import { stopCategory } from "@/components/looks/itinerary/category";
import { TileBody } from "@/components/looks/itinerary/tile-body";
import { PhotoImg } from "@/components/photos/photo-img";
import { formatDay, formatDuration, formatMoney, formatTime } from "@/lib/format";
import { KIND_LABEL, type Idea } from "@/lib/drafts";
import { connectorDetails, connectorLabel, formatTotal, kindOf, type DayGroup, type DayTotals, type StayMark } from "@/lib/itinerary";
import { stopRows } from "@/lib/itinerary-rows";
import { creditText } from "@/lib/photos/shared";
import type { ImageRow } from "@/lib/queries/images";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";
import { DayWeather } from "./day-weather";
import type { WeatherDay } from "@/lib/weather";

/* The other day header and stop card looks, loaded only when one is picked. */
const DayHead = dynamic(() => import("@/components/looks/itinerary/day-head").then((m) => m.DayHead), { loading: () => null });
const CardBody = dynamic(() => import("@/components/looks/itinerary/card-body").then((m) => m.CardBody), { loading: () => null });
const DAY_LOOKS = ["calendar", "flap", "meter", "label", "colour"];
const CARD_LOOKS = ["strip", "ticket", "bar", "chips"];
const CAT_ICON = { food: Utensils, stay: BedDouble, transport: Bus, sight: Landmark };

type Item = Row<"itinerary_items">;
const KIND_ICON: Record<string, LucideIcon> = { stay: BedDouble, food: Utensils, sight: Landmark };
const MODE_ICON: Record<string, LucideIcon> = { walk: Footprints, taxi: Car, bus: Bus, train: Train, motorbike: Bike, flight: Plane };
const BUFFER_ICON: Record<string, LucideIcon> = { rest: Coffee, meal: Utensils, waiting: Hourglass, "check-in/out": LogIn };

/** The list the rows sit in: it draws the dotted line behind their circles. */
export const TIMELINE = "relative before:absolute before:top-6 before:bottom-6 before:left-[19px] before:border-l-[3px] before:border-dotted before:border-line-strong";

/** The numbered circle on the dotted line. `look` is the picked stop marker, `cat` the category it takes its colour and icon from. */
function Node({ children, tone = "ink", look, cat }: { children: ReactNode; tone?: "ink" | "stay" | "tentative"; look?: string; cat: keyof typeof CAT_ICON }) {
  // A tentative stop keeps its open circle in every look.
  const marker = tone === "tentative" || look === "current" ? undefined : look;
  const Icon = CAT_ICON[cat];
  let content = children;
  // The number stays for screen readers where the look hides it. A stay's circle already holds its icon.
  if (marker === "icon" && tone !== "stay")
    content = (
      <>
        <Icon className="size-[18px]" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">{children}</span>
      </>
    );
  if (marker === "dot") content = <span className="sr-only">{tone === "stay" ? "Stay" : children}</span>;
  return (
    <span
      data-lcat={marker ? cat : undefined}
      className={cn(
        "relative z-[1] mt-4 grid size-10 place-items-center rounded-full font-mono text-[15px] font-bold shadow-[0_0_0_5px_var(--ground)]",
        tone === "ink" && "bg-ink text-ground",
        tone === "stay" && "bg-[var(--chart-3)] text-white",
        tone === "tentative" && "border-2 border-line-strong bg-ground text-fg-muted",
        marker === "colour" && "it-marker",
        marker === "icon" && "it-marker-icon",
        marker === "squircle" && "it-marker-squircle",
        marker === "dot" && "it-marker-dot",
        marker === "board" && "it-marker-board",
      )}
    >
      {content}
    </span>
  );
}

/** The photo saved on the linked board idea (its cover), else a calm placeholder. */
function Thumb({ item, idea, images, urlOf, small }: { item: Item; idea?: Idea; images: ImageRow[]; urlOf: (r: ImageRow) => string | null; small: boolean }) {
  const Icon = KIND_ICON[idea?.kind ?? "sight"] ?? Landmark;
  const cover = images[0];
  const placeholder = (
    <span className="absolute inset-0 grid place-items-center bg-surface-2 text-fg-muted ring-[1.5px] ring-line-strong ring-inset">
      <span className="flex flex-col items-center gap-1 text-xs font-bold">
        <Icon className="size-6" strokeWidth={1.7} aria-hidden />
        {!small && "No photo"}
      </span>
    </span>
  );
  return (
    <div
      className={cn("relative shrink-0 self-stretch overflow-hidden rounded-[calc(14px*var(--rs,1))] bg-surface-2", small ? "size-16 self-center" : "min-h-36 w-[112px] lg:w-48")}
      title={cover ? (creditText(cover) ?? undefined) : undefined}
    >
      {cover ? (
        <PhotoImg src={urlOf(cover)} alt={`Photo of ${item.activity}`} className="absolute inset-0 size-full object-cover" fallback={placeholder} />
      ) : (
        placeholder
      )}
    </div>
  );
}

export function StopCard({
  item,
  number,
  idea,
  images,
  urlOf,
  currency,
  canEdit,
  compact,
  onOpen,
  onEdit,
  onDone,
  onRemove,
  handle,
  children,
}: {
  item: Item;
  number: number;
  idea?: Idea;
  images: ImageRow[];
  urlOf: (r: ImageRow) => string | null;
  currency: string;
  canEdit: boolean;
  /** Reorder mode: a small photo and one line, so a long day fits on the screen while dragging. */
  compact: boolean;
  /** Click on the card: view it. */
  onOpen: () => void;
  /** The menu's Edit: the form. */
  onEdit: () => void;
  onDone: (done: boolean) => void;
  onRemove: () => void;
  handle?: ReactNode;
  children?: ReactNode;
}) {
  const look = useLook("itinerary");
  const tile = look.card === "tile";
  const flat = CARD_LOOKS.includes(look.card);
  const rows = stopRows(item, idea, currency);
  const shown = compact ? rows.slice(0, 1) : rows;
  const type = item.type ?? (idea ? KIND_LABEL[idea.kind] : "Stop");
  const sub = item.note && !/^https?:\/\//i.test(item.note) ? item.note.split("\n")[0] : (item.city ?? "");
  return (
    <div className="grid grid-cols-[40px_1fr] gap-3.5 pb-5">
      <Node tone={item.tentative ? "tentative" : "ink"} look={look.marker} cat={stopCategory(type)}>
        {number}
      </Node>
      <div className="min-w-0">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-bold text-fg-muted">
              <span>{item.at_time ? `${type} · ${formatTime(item.at_time)}` : type}</span>
              {item.tentative && <span className="inline-flex min-h-5 items-center rounded-full px-2 font-sans text-xs ring-[1.5px] ring-line-strong">Tentative</span>}
              {idea?.dealBreaker && <MustFlag />}
            </p>
            <h3 className={cn("font-display text-[21px] leading-[1.12] font-extrabold tracking-tight text-balance", item.done && "text-fg-muted line-through")}>
              {item.activity}
            </h3>
            {!compact && sub && <p className="mt-1 line-clamp-1 text-sm text-fg-muted">{sub}</p>}
          </div>
        </div>
        <div
          className={cn(
            "press-card relative mt-3 items-center rounded-[calc(22px*var(--rs,1))] bg-surface",
            flat
              ? "it-tile overflow-hidden"
              : tile
              ? cn("it-tile flex gap-4 overflow-hidden p-3", (handle || canEdit) && "pr-14")
              : cn("grid gap-3 p-2.5 shadow-card", compact ? "grid-cols-[64px_1fr]" : "grid-cols-[112px_1fr] lg:grid-cols-[12rem_1fr] lg:p-3"),
            item.tentative && "border-2 border-dashed border-line-strong bg-transparent shadow-none",
          )}
        >
          {/* The whole card opens it: an editor gets the form, a viewer the read-only view. Not while dragging, where the handle shows. */}
          {!handle && (
            <button type="button" data-card-open onClick={onOpen} aria-label={`Open ${item.activity}`} className="absolute inset-0 rounded-[calc(22px*var(--rs,1))] focus-visible:outline-3 focus-visible:outline-[var(--focus)]" />
          )}
          <div className="absolute top-1 right-1 z-[1]">{handle ?? (canEdit ? <CardMenu item={item} onEdit={onEdit} onDone={onDone} onRemove={onRemove} /> : null)}</div>
          {flat ? (
            <CardBody look={look.card} item={item} type={type} warnings={rows.filter((r) => r.tone === "warn")} small={compact} />
          ) : tile ? (
            <TileBody item={item} type={type} cover={images[0]} urlOf={urlOf} warnings={rows.filter((r) => r.tone === "warn")} small={compact} />
          ) : (
            <>
              <Thumb item={item} idea={idea} images={images} urlOf={urlOf} small={compact} />
              <ul className={cn("pointer-events-none min-w-0", (handle || canEdit) && "pr-9")}>
                {shown.map((r, n) => {
                  const Icon = CHIP_ICONS[r.icon] ?? Timer;
                  return (
                    <li key={r.label} className={cn("grid min-h-12 grid-cols-[22px_1fr] items-center gap-2.5 py-1", n > 0 && "border-t border-border")}>
                      <Icon className={cn("size-[18px]", r.tone === "warn" ? "text-warn-text" : r.tone === "ok" ? "text-teal" : "text-teal")} strokeWidth={2.4} aria-hidden />
                      <span className="min-w-0">
                        <b className={cn("block truncate text-sm leading-tight", r.tone === "warn" && "text-warn-text")}>{r.value}</b>
                        <small className="block text-xs text-fg-muted">{r.label}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

/** The card's one menu, at its upper right: edit it, mark it done, open its place on the board (drafts), or take it out of the itinerary. */
function CardMenu({ item, onEdit, onDone, onRemove }: { item: Item; onEdit: () => void; onDone: (done: boolean) => void; onRemove: () => void }) {
  const row = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-medium outline-none data-[highlighted]:bg-surface-2";
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${item.tentative ? "Tentative: " : ""}${item.activity}. Menu`}
        className="grid size-11 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg"
      >
        <EllipsisVertical className="size-[22px]" strokeWidth={2.4} aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} className="z-50 min-w-52 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
          <DropdownMenu.Item onSelect={onEdit} className={row}>
            <Pencil className="size-4 text-fg-muted" aria-hidden />
            Edit
          </DropdownMenu.Item>
          {!item.tentative && (
            <DropdownMenu.Item onSelect={() => onDone(!item.done)} className={row}>
              <CircleCheck className="size-4 text-fg-muted" aria-hidden />
              {item.done ? "Mark incomplete" : "Mark complete"}
            </DropdownMenu.Item>
          )}
          {item.tentative && item.source_id && (
            <DropdownMenu.Item asChild className={row}>
              <Link href={`/places?idea=${item.source_table}:${item.source_id}`}>
                <ArrowUpRight className="size-4 text-fg-muted" aria-hidden />
                Open on the board
              </Link>
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Item onSelect={onRemove} className={cn(row, "text-danger")}>
            <Trash2 className="size-4" aria-hidden />
            Remove from itinerary
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** A commute or a break between two places: the circled icon on the line, its length, cost and note. */
export function ConnectorRow({
  item,
  currency,
  canEdit,
  onOpen,
  handle,
}: {
  item: Item;
  currency: string;
  canEdit: boolean;
  onOpen: () => void;
  handle?: ReactNode;
}) {
  const k = kindOf(item);
  const d = connectorDetails(item.details);
  const Icon = (k === "commute" ? MODE_ICON[d.mode ?? ""] : BUFFER_ICON[d.bufferKind ?? ""]) ?? (k === "commute" ? Car : Timer);
  const ring = k === "commute" ? "var(--chart-3)" : "var(--chart-4)";
  const label = connectorLabel(item);
  const body = (
    <>
      <span
        className="relative z-[1] ml-1 grid size-8 shrink-0 place-items-center rounded-full bg-surface"
        style={{ color: ring, boxShadow: `inset 0 0 0 2px ${ring}, 0 0 0 5px var(--ground)` }}
      >
        <Icon className="size-4" strokeWidth={2.4} aria-hidden />
      </span>
      <span className="min-w-0 text-left text-sm font-bold text-fg-muted">
        {label} · <em className="font-mono font-medium text-fg not-italic">{formatDuration(item.duration_min) || "length not set"}</em>
        {d.cost !== undefined && <small className="ml-2 font-medium">{formatMoney(d.cost, currency)}</small>}
        {d.note && <small className="mt-0.5 block truncate font-medium">{d.note}</small>}
      </span>
    </>
  );
  return (
    <div className="mb-5 grid min-h-11 grid-cols-[40px_1fr_auto] items-center gap-3.5">
      {canEdit && !handle ? (
        <button type="button" onClick={onOpen} aria-label={`${label}, ${formatDuration(item.duration_min)}. Edit`} className="col-span-2 grid grid-cols-subgrid items-center rounded-xl">
          {body}
        </button>
      ) : (
        <div className="col-span-2 grid grid-cols-subgrid items-center">{body}</div>
      )}
      {handle}
    </div>
  );
}

/** A stay on its check-in or check-out day. Worked out from the Stays page, never stored here. */
export function StayRow({ mark, status }: { mark: StayMark; status: string }) {
  const look = useLook("itinerary");
  return (
    <div className="grid grid-cols-[40px_1fr] gap-3.5 pb-5">
      <Node tone="stay" look={look.marker} cat="stay">
        <BedDouble className="size-[18px]" strokeWidth={2.4} aria-hidden />
      </Node>
      <Link href="/stays" className="mt-1 block min-w-0 rounded-2xl py-1">
        <p className="font-mono text-xs font-bold text-fg-muted">{mark.kind === "in" ? "Stay · check in" : "Stay · check out"}</p>
        <p className="font-display text-lg leading-tight font-extrabold tracking-tight">{mark.hotel}</p>
        <p className="text-sm text-fg-muted">{status}</p>
      </Link>
    </div>
  );
}

/** The quiet divider between days: the day, its date (worked out from the trip start), the total and a soft warning. */
/** The day divider, as in the mockup: a centred label with a quiet line either side. No add button here. */
export function DaySplit({ group, totals, weather }: { group: DayGroup; totals: DayTotals; weather?: WeatherDay }) {
  const dayhead = useLook("itinerary").dayhead;
  const gradient = dayhead === "gradient";
  const title = group.day === null ? "Unscheduled" : `Day ${group.day}${group.date ? ` · ${formatDay(group.date)}` : ""}`;
  const summary = totals.total ? formatTotal(totals.total) : null;
  return (
    <div role="separator" aria-label={title} className="mb-6 ml-[54px] flex flex-col items-center gap-2">
      <div className="flex w-full items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-line" />
        {/* "Unscheduled" has no day number or date, so it keeps the plain pill. */}
        {group.day !== null && DAY_LOOKS.includes(dayhead) ? (
          <DayHead look={dayhead} day={group.day} date={group.date} minutes={totals.total} hours={summary ?? "0h"} />
        ) : (
          <span
            className={cn(
              "inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-bold",
              gradient ? "it-dayhead-gradient" : "bg-surface text-fg-muted shadow-[inset_0_0_0_1.5px_var(--line)]",
            )}
          >
            <CalendarDays className="size-3.5" strokeWidth={2.4} aria-hidden />
            {title}
            {summary && <span className="font-mono font-medium">{summary}</span>}
          </span>
        )}
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>
      {(weather || totals.long) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {weather && <DayWeather weather={weather} />}
          {totals.long && (
            <span className="inline-flex min-h-6 items-center gap-1 rounded-full bg-warn-tint px-2.5 text-xs font-bold text-warn-text">
              <TriangleAlert className="size-3.5" strokeWidth={2.6} aria-hidden />
              Long day
            </span>
          )}
        </div>
      )}
    </div>
  );
}
