"use client";

import { ArrangeKebab, ArrangeProvider, Board } from "@/components/arrange/arrange";
import { Ban, BedDouble, CalendarDays, Clock, Coffee, EllipsisVertical, MapPin, NotebookText, Pencil, Ticket, Trash2 } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { useLook } from "@/components/look";
import { StaysBanner } from "@/components/looks/stays/banner";
import { tripDays } from "@/components/looks/stays/coverage";
import { PhotoStayCard } from "@/components/looks/stays/photo-card";
import { StampStatus } from "@/components/looks/stays/stamp-status";
import { SummaryTiles } from "@/components/looks/stays/summary-tiles";
import { TripNights } from "@/components/looks/stays/trip-nights";
import { CoverHero } from "@/components/photos/cover-hero";
import { LogExpenseRow } from "@/components/plan/log-expense";
import { EditOnly, useCanEdit, useTrip } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, StatusChip } from "@/components/ui/status-chip";
import { localISODate, pricePerNight, stayNights, tripNights } from "@/lib/calc";
import { ideaKey } from "@/lib/drafts";
import { formatDay, formatMoney, formatTime } from "@/lib/format";
import { FormGroup } from "@/components/ui/form-group";
import { useImages, usePhotoUrls, type ImageRow } from "@/lib/queries/images";
import { useRemoveStay, useSetStayStatus, useStays } from "@/lib/queries/stays";
import type { Stay } from "@/lib/stays";
import { AddStayMenu, type StayStep } from "./add-stay-menu";
import { PlaceLinks } from "@/components/ui/place-links";
import { cancellationFact, checkInFact, isBooked, parseStayDetails, type Fact } from "@/lib/stay-details";
import { useClientValue } from "@/lib/use-client-value";
import { cn } from "@/lib/utils";

/** The other look options: each loads only for an account that picked it (no ssr: false, so no flash). */
const StaysHeader = dynamic(() => import("@/components/looks/stays/header-looks").then((m) => m.StaysHeader));
const StaySummaryLook = dynamic(() => import("@/components/looks/stays/summary-looks").then((m) => m.StaySummaryLook));
const CoverageLook = dynamic(() => import("@/components/looks/stays/coverage-looks").then((m) => m.CoverageLook));
const StayCardLook = dynamic(() => import("@/components/looks/stays/card-looks").then((m) => m.StayCardLook));
const StatusLook = dynamic(() => import("@/components/looks/stays/status-looks").then((m) => m.StatusLook));
const CityGroups = dynamic(() => import("@/components/looks/stays/city-groups").then((m) => m.CityGroups));

/** Form sheets load on first open, keeping zod / react-hook-form / vaul out of the page's initial JS. */
const StayFlow = dynamic(() => import("./stay-flow").then((m) => m.StayFlow), { ssr: false });

export const byCheckIn =(a: Stay, b: Stay) =>
  (a.check_in ?? "9").localeCompare(b.check_in ?? "9") || a.created_at.localeCompare(b.created_at);

/** A stay IS its hotel idea (same id), so its photos are the idea's photos: nothing new is stored or fetched. */
export function useStayPhotos() {
  const { byIdea } = useImages();
  const urlOf = usePhotoUrls();
  const imagesFor = (s: Stay): ImageRow[] => byIdea.get(ideaKey("hotel_ideas", s.id)) ?? [];
  return { imagesFor, urlOf };
}

function Photo({ stay, photos, className }: { stay: Stay; photos: ReturnType<typeof useStayPhotos>; className?: string }) {
  const images = photos.imagesFor(stay);
  if (images.length > 0)
    return <CoverHero images={images} urlOf={photos.urlOf} name={stay.hotel} tag={null} className={className} />;
  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] flex-col items-center justify-center gap-1 bg-gradient-to-br from-[color-mix(in_srgb,var(--chart-3)_30%,var(--surface))] to-[color-mix(in_srgb,var(--chart-1)_24%,var(--surface))] text-fg-muted",
        className,
      )}
    >
      <BedDouble className="size-9 opacity-70" strokeWidth={1.6} aria-hidden />
      <span className="text-[13px] font-bold">No photo yet</span>
    </div>
  );
}

const factClass = (f: Fact) =>
  f.tone === "ok" ? "bg-teal-tint text-teal" : f.tone === "warn" ? "bg-warn-tint text-warn-text" : "bg-surface-2 text-fg";

function Facts({ facts }: { facts: (Fact | null)[] }) {
  const shown = facts.filter((f): f is Fact => !!f);
  if (shown.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Key facts">
      {shown.map((f) => (
        <li key={f.label} className={cn("inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-bold", factClass(f))}>
          {f.label}
        </li>
      ))}
    </ul>
  );
}

function datesLine(s: Stay, n: number | null) {
  return s.check_in
    ? `${formatDay(s.check_in, "d MMM")} → ${formatDay(s.check_out, "d MMM")}${n !== null ? ` · ${n} ${n === 1 ? "night" : "nights"}` : ""}`
    : "Dates not set";
}

/** The figures the header and summary show. Cancelled stays count in none of them. */
function useStayFigures(stays: Stay[]) {
  const trip = useTrip();
  const active = stays.filter((s) => s.status !== "Cancelled");
  const total = active.reduce((s, x) => s + Number(x.total ?? 0), 0);
  const nights = active.reduce((s, x) => s + (stayNights(x.check_in, x.check_out) ?? 0), 0);
  const needed = tripNights(trip.start_date, trip.end_date);
  const booked = active.filter((s) => isBooked(s.status)).length;
  const nightsText = needed !== null ? `${nights} of ${needed}` : String(nights);
  return { active: active.length, total: formatMoney(total, trip.home_currency), nights, needed, nightsText, booked };
}

/** Total, nights and booked: today's strip of figures, or one of the other summary looks. */
export function StaySummary({ stays }: { stays: Stay[] }) {
  const f = useStayFigures(stays);
  const { summary } = useLook("stays");
  if (summary === "rings" || summary === "big" || summary === "sentence" || summary === "board")
    return <StaySummaryLook look={summary} count={stays.length} {...f} />;
  if (summary === "tiles")
    return (
      <SummaryTiles
        tiles={[
          { label: "Total stays", value: f.total },
          { label: "Nights covered", value: f.nightsText, share: f.needed ? f.nights / f.needed : 0 },
          { label: "Booked", value: `${f.booked} of ${f.active}`, share: f.active ? f.booked / f.active : 0 },
        ]}
      />
    );
  return (
    <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5 rounded-[calc(18px*var(--rs,1))] bg-surface p-3.5 shadow-card sm:flex sm:gap-8">
      <div className="col-span-2 sm:col-span-1">
        <dd className="font-mono text-[17px] font-bold">{f.total}</dd>
        <dt className="text-xs font-bold text-fg-muted">Total stays</dt>
      </div>
      <div>
        <dd className="font-mono text-[17px] font-bold">{f.nightsText}</dd>
        <dt className="text-xs font-bold text-fg-muted">Nights covered</dt>
      </div>
      <div>
        <dd className="font-mono text-[17px] font-bold">
          {f.booked} of {f.active}
        </dd>
        <dt className="text-xs font-bold text-fg-muted">Booked</dt>
      </div>
    </dl>
  );
}

/** The top of the page: header (with the add button) and summary. */
export function StaysTop({ stays, add, noSummary }: { stays: Stay[]; add: ReactNode; noSummary?: boolean }) {
  const f = useStayFigures(stays);
  const look = useLook("stays");
  // The new headers and summaries describe stays, so with none yet (or while loading) today's page is shown.
  const header = stays.length > 0 ? look.header : "current";
  const ownHeader = header !== "current";
  const ownSummary = stays.length > 0 && look.summary !== "current";
  const line = `${stays.length} ${stays.length === 1 ? "stay" : "stays"} · ${f.nightsText} nights · ${f.booked} of ${f.active} booked`;
  return (
    <>
      {header === "banner" && <StaysBanner line={line} total={f.total} add={add} />}
      {(header === "count" || header === "sticky" || header === "split" || header === "fab") && (
        <StaysHeader look={header} count={stays.length} line={line} total={f.total} add={add} />
      )}
      {!(ownHeader && ownSummary) && (
        <div className="flex items-start justify-between gap-3">
          {ownSummary ? null : stays.length > 0 ? (
            <StaySummary stays={stays} />
          ) : (
            <p className="text-sm text-fg-muted">Where you&rsquo;ll sleep each night, and what&rsquo;s booked.</p>
          )}
          {!ownHeader && (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {add}
              <ArrangeKebab />
            </div>
          )}
        </div>
      )}
      {ownSummary && !noSummary && <StaySummary stays={stays} />}
    </>
  );
}

/** One stay in the list, in the account's card and status looks. */
export function StayCard({
  stay: s,
  photos,
  today,
  onOpen,
}: {
  stay: Stay;
  photos: ReturnType<typeof useStayPhotos>;
  today: string | null;
  onOpen: () => void;
}) {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const setStatus = useSetStayStatus();
  const look = useLook("stays");
  const cur = trip.home_currency;
  const n = stayNights(s.check_in, s.check_out);
  const ppn = pricePerNight(s.total, n);
  const d = parseStayDetails(s.details);
  const row = look.layout === "list"; // one row per stay, always today's card
  const change = canEdit ? (v: Parameters<typeof setStatus>[1]) => setStatus(s.id, v) : undefined;
  const status =
    look.status === "stamp" ? (
      <StampStatus status={s.status} label={s.hotel} onChange={change} />
    ) : look.status === "tracker" || look.status === "dot" || look.status === "chip" ? (
      <StatusLook look={look.status} status={s.status} label={s.hotel} onChange={change} />
    ) : (
      <span className="inline-block rounded-full bg-surface px-0.5 text-fg shadow-float">
        {canEdit ? (
          <StatusChip status={s.status} label={s.hotel} onChange={(v) => setStatus(s.id, v)} />
        ) : (
          <StatusBadge status={s.status} />
        )}
      </span>
    );
  const facts = (
    <Facts
      facts={[
        cancellationFact(d, today),
        isBooked(s.status) ? checkInFact(s.check_in, s.check_out, today) : null,
        d.breakfast ? { label: "Breakfast included" } : null,
      ]}
    />
  );
  const price =
    s.total === null
      ? null
      : ppn !== null
        ? { amount: formatMoney(ppn, cur), unit: "night" as const, total: formatMoney(s.total, cur) }
        : { amount: formatMoney(s.total, cur), unit: "stay" as const, total: null };
  const place = [s.city, s.room].filter(Boolean).join(" · ");
  if (!row && (look.card === "pass" || look.card === "key" || look.card === "tiles" || look.card === "receipt"))
    return (
      <li>
        <StayCardLook
          look={look.card}
          name={s.hotel}
          place={place}
          checkIn={s.check_in}
          checkOut={s.check_out}
          nights={n}
          price={price}
          onOpen={onOpen}
          status={status}
          facts={facts}
          footer={<LogExpenseRow kind="hotel_ideas" item={s} className="pb-0" />}
        />
      </li>
    );
  if (!row && look.card === "photo")
    return (
      <li>
        <PhotoStayCard
          name={s.hotel}
          place={place}
          dates={datesLine(s, n)}
          images={photos.imagesFor(s)}
          urlOf={photos.urlOf}
          onOpen={onOpen}
          status={status}
          price={price}
          facts={facts}
          footer={<LogExpenseRow kind="hotel_ideas" item={s} className="pb-0" />}
        />
      </li>
    );
  return (
    <li>
      <article
        aria-label={s.hotel}
        className={cn("press-card flex h-full overflow-hidden rounded-[calc(22px*var(--rs,1))] bg-surface shadow-card", row ? "flex-row" : "flex-col")}
      >
        <div className={cn("relative", row && "w-28 shrink-0 sm:w-[200px]")}>
          <button type="button" data-card-open onClick={onOpen} className={cn("block w-full text-left", row && "h-full")} aria-label={`Open ${s.hotel}`}>
            <Photo stay={s} photos={photos} className={row ? "aspect-auto h-full min-h-[130px]" : "aspect-[16/10] lg:aspect-[4/3]"} />
          </button>
          {!row && <span className="absolute top-2.5 left-2.5">{status}</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-4">
          {row && <span className="w-fit">{status}</span>}
          <button type="button" onClick={onOpen} className="flex flex-col gap-1.5 text-left">
            <h3 className="font-display text-[19px] leading-[1.15] font-extrabold tracking-tight">{s.hotel}</h3>
            {(s.city || s.room) && (
              <span className="flex items-center gap-1.5 text-sm text-fg-muted">
                <MapPin className="size-[15px] shrink-0" strokeWidth={2.4} aria-hidden />
                <span className="truncate">{[s.city, s.room].filter(Boolean).join(" · ")}</span>
              </span>
            )}
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <CalendarDays className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
              {datesLine(s, n)}
            </span>
          </button>
          {facts}
          {s.total !== null && (
            <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t border-border pt-2.5">
              <span className="font-mono text-lg font-bold whitespace-nowrap tabular-nums">
                {ppn !== null ? formatMoney(ppn, cur) : formatMoney(s.total, cur)}
                <small className="font-sans text-[13px] font-medium text-fg-muted"> / {ppn !== null ? "night" : "stay"}</small>
              </span>
              {ppn !== null && (
                <span className="text-[13px] whitespace-nowrap text-fg-muted">
                  total <b className="font-mono text-fg">{formatMoney(s.total, cur)}</b>
                </span>
              )}
            </p>
          )}
          <LogExpenseRow kind="hotel_ideas" item={s} />
        </div>
      </article>
    </li>
  );
}

const LAYOUTS = {
  current: "grid gap-4 lg:grid-cols-3 lg:gap-5 2xl:grid-cols-4 min-[2200px]:grid-cols-5",
  twoup: "grid gap-4 sm:grid-cols-2 lg:gap-5",
  fourup: "grid [&>li]:min-w-0 [&_article]:w-full gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  mosaic: "grid [&>li]:min-w-0 [&_article]:w-full grid-flow-dense gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:[&>li:first-child]:col-span-2 sm:[&>li:first-child]:row-span-2",
  list: "grid gap-2.5",
};

/** The stay cards in the account's layout. */
export function StayList({
  stays,
  photos,
  today,
  onOpen,
}: {
  stays: Stay[];
  photos: ReturnType<typeof useStayPhotos>;
  today: string | null;
  onOpen: (id: string) => void;
}) {
  const { layout } = useLook("stays");
  const card = (s: Stay) => <StayCard key={s.id} stay={s} photos={photos} today={today} onOpen={() => onOpen(s.id)} />;
  if (layout === "city") return <CityGroups stays={stays} renderStay={card} />;
  return <ul className={LAYOUTS[layout as keyof typeof LAYOUTS] ?? LAYOUTS.current}>{stays.map(card)}</ul>;
}

export function Stays() {
  return (
    <ArrangeProvider>
      <StaysPage />
    </ArrangeProvider>
  );
}

function StaysPage() {
  const trip = useTrip();
  const canEdit = useCanEdit();
  const { data: stays = [], isPending } = useStays(byCheckIn);
  // What is open over the page: the idea picker, the stay form (the same form as a place), or an add-a-plan form.
  const [flow, setFlow] = useState<StayStep | null>(null);
  const photos = useStayPhotos();
  const today = useClientValue(() => localISODate(), null);
  const [openId, setOpenId] = useState<string | null>(null);

  const opened = stays.find((s) => s.id === openId);
  const look = useLook("stays");
  // The nights coverage describes stays, so with none yet (or while loading) it is left out.
  const active = stays.filter((s) => s.status !== "Cancelled");
  const days = look.coverage !== "current" && stays.length > 0 ? tripDays(trip.start_date, trip.end_date, active) : [];
  const coverage =
    days.length === 0 ? null : look.coverage === "segments" || look.coverage === "gantt" || look.coverage === "gaps" ? (
      <CoverageLook look={look.coverage} days={days} stays={active} onFind={canEdit ? () => setFlow({ step: "pick" }) : undefined} />
    ) : (
      <TripNights days={days} />
    );

  // No Add button until the stays are read: the header changes then, which would close an open menu.
  const add = isPending ? null : (
    <EditOnly>
      <AddStayMenu onChoose={setFlow} />
    </EditOnly>
  );
  const ownSummary = stays.length > 0 && look.summary !== "current";
  const list = (
    <>
      {isPending ? (
        <Skeleton className="h-64" />
      ) : stays.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-5 py-9 text-center shadow-card">
          <BedDouble className="size-10 text-fg-muted" strokeWidth={1.8} aria-hidden />
          <p className="max-w-[40ch] text-fg-muted">
            No stays yet. Shortlist hotels on Places, then add the one you book here.
          </p>
          <EditOnly>
            <AddStayMenu onChoose={setFlow} label="Add a stay" variant="primary" />
          </EditOnly>
        </div>
      ) : (
        <StayList stays={stays} photos={photos} today={today} onOpen={setOpenId} />
      )}
    </>
  );

  return (
    <div className="space-y-4">
      <Board
        name="stays"
        cards={[
          ...(ownSummary ? [{ id: "summary", label: "Summary", node: <StaySummary stays={stays} /> }] : []),
          ...(coverage ? [{ id: "nights", label: "Trip nights", node: coverage }] : []),
          { id: "list", label: "Stay cards", node: list },
        ]}
      >
        {(slot) => (
          <>
            <StaysTop stays={stays} add={add} noSummary />
            {ownSummary && slot("summary")}
            {coverage && slot("nights")}
            {slot("list")}
          </>
        )}
      </Board>

      {opened && (
        <StayDetail
          stay={opened}
          photos={photos}
          today={today}
          canEdit={canEdit}
          onEdit={() => {
            setOpenId(null);
            setFlow({ step: "form", stay: opened });
          }}
          onClose={() => setOpenId(null)}
        />
      )}
      {/* Also there, showing nothing, while a stay is open: React delays a lazy part that has never been shown by 300 ms, and
          "Edit" should change over at once. */}
      {(flow || (opened && canEdit)) && <StayFlow flow={flow} onFlow={setFlow} onClose={() => setFlow(null)} />}
    </div>
  );
}

function StayDetail({
  stay,
  photos,
  today,
  canEdit,
  onEdit,
  onClose,
}: {
  stay: Stay;
  photos: ReturnType<typeof useStayPhotos>;
  today: string | null;
  canEdit: boolean;
  onEdit: () => void;
  onClose: () => void;
}) {
  const trip = useTrip();
  const remove = useRemoveStay();
  const setStatus = useSetStayStatus();
  const [showRef, setShowRef] = useState(false);
  const cur = trip.home_currency;
  const n = stayNights(stay.check_in, stay.check_out);
  const ppn = pricePerNight(stay.total, n);
  const d = parseStayDetails(stay.details);
  const cancel = cancellationFact(d, today);
  const menuRow = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-semibold outline-none data-[highlighted]:bg-surface-2";
  const cancelled = stay.status === "Cancelled";
  const tile = "rounded-2xl px-3.5 py-3";
  return (
    <Sheet
      open
      side
      onOpenChange={(o) => !o && onClose()}
      title={stay.hotel}
      eyebrow="Stays"
      description={stay.city ?? undefined}
      headerExtra={
        canEdit ? (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger aria-label="More actions" className="grid size-11 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
              <EllipsisVertical className="size-5" aria-hidden />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={4} className="z-[60] min-w-52 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
                {!cancelled && (
                  <DropdownMenu.Item onSelect={() => setStatus(stay.id, "Cancelled")} className={menuRow}>
                    <Ban className="size-4 text-fg-muted" aria-hidden />
                    Cancel stay
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Item
                  onSelect={() => {
                    remove(stay);
                    onClose();
                  }}
                  className={cn(menuRow, "text-danger")}
                >
                  <Trash2 className="size-4" aria-hidden />
                  Remove from Stays
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ) : undefined
      }
    >
      <div className="space-y-5 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={stay.status} />
          {canEdit && (
            <Button size="sm" aria-label="Edit stay" onClick={onEdit}>
              <Pencil className="size-[18px]" aria-hidden />
              Edit
            </Button>
          )}
          <LogExpenseRow kind="hotel_ideas" item={stay} className="pb-0" />
        </div>

        <Photo stay={stay} photos={photos} className="aspect-[2/1] rounded-[calc(18px*var(--rs,1))]" />

        <dl className="grid grid-cols-2 gap-2.5">
          <div className={cn(tile, "bg-teal-tint text-teal")}>
            <dt className="field-label text-xs font-bold">Check-in</dt>
            <dd className="text-[17px] leading-tight font-bold">
              {stay.check_in ? [formatDay(stay.check_in), d.checkInTime ? formatTime(d.checkInTime) : null].filter(Boolean).join(" · ") : "Not set"}
            </dd>
          </div>
          <div className={cn(tile, "bg-teal-tint text-teal")}>
            <dt className="field-label text-xs font-bold">Check-out</dt>
            <dd className="text-[17px] leading-tight font-bold">{stay.check_out ? formatDay(stay.check_out) : "Not set"}</dd>
          </div>
          <div className={cn(tile, "bg-surface-2")}>
            <dt className="field-label text-xs font-bold text-fg-muted">Nights</dt>
            <dd className="text-[17px] leading-tight font-bold">{n !== null ? n : "–"}</dd>
          </div>
          <div className={cn(tile, "bg-surface-2")}>
            <dt className="field-label text-xs font-bold text-fg-muted">Total</dt>
            <dd className="text-[17px] leading-tight font-bold">{stay.total !== null ? formatMoney(stay.total, cur) : "–"}</dd>
            {ppn !== null && n !== null && <dd className="text-xs text-fg-muted">{formatMoney(ppn, cur)} per night</dd>}
          </div>
        </dl>

        {cancel && (
          <p className={cn("flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold", cancel.tone === "warn" ? "bg-warn-tint text-warn-text" : "bg-teal-tint text-teal")}>
            <Clock className="size-5 shrink-0" aria-hidden />
            {cancel.label}
          </p>
        )}
        {d.breakfast && (
          <p className="inline-flex items-center gap-2 text-sm font-bold">
            <Coffee className="size-4" strokeWidth={2.4} aria-hidden />
            Breakfast included
          </p>
        )}

        {(stay.room || (canEdit && stay.confirmation) || d.website || d.mapsUrl) && (
          <FormGroup icon={Ticket} title="Booking">
            {(stay.room || (canEdit && stay.confirmation)) && (
              <ul className="overflow-hidden rounded-2xl bg-surface-2">
                {canEdit && stay.confirmation && (
                  <li className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-3 px-3.5 py-1.5">
                    <span className="min-w-0">
                      <small className="block text-xs text-fg-muted">Confirmation no. (only you)</small>
                      <b className="block font-mono text-[15px] tracking-wider">{showRef ? stay.confirmation : "••••••"}</b>
                    </span>
                    <button type="button" onClick={() => setShowRef((v) => !v)} aria-pressed={showRef} className="min-h-11 px-2 text-sm font-extrabold text-teal">
                      {showRef ? "Hide" : "Show"}
                    </button>
                  </li>
                )}
                {stay.room && (
                  <li className={cn("min-h-14 px-3.5 py-2", canEdit && stay.confirmation && "border-t border-border")}>
                    <small className="block text-xs text-fg-muted">Room</small>
                    <b className="block text-[15px] leading-tight">{stay.room}</b>
                  </li>
                )}
              </ul>
            )}
            <PlaceLinks website={d.website} mapsUrl={d.mapsUrl} className="flex flex-wrap gap-x-5" />
          </FormGroup>
        )}

        {stay.note && (
          <FormGroup icon={NotebookText} title="Notes">
            <p className="rounded-2xl bg-surface-2 px-3.5 py-3 text-[15px] whitespace-pre-line">{stay.note}</p>
          </FormGroup>
        )}
      </div>
    </Sheet>
  );
}
