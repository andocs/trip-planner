"use client";

import { BedDouble, Moon } from "lucide-react";
import type { ReactNode } from "react";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  place: string;
  checkIn: string | null;
  checkOut: string | null;
  nights: number | null;
  /** null when the stay has no total. */
  price: { amount: string; unit: "night" | "stay"; total: string | null } | null;
  onOpen: () => void;
  status: ReactNode;
  facts: ReactNode;
  footer: ReactNode;
};

const radius = "rounded-[calc(26px*var(--rs,1))]";
const small = "block font-mono text-[10px] font-bold tracking-[0.14em] uppercase";
const nightsText = (n: number | null) => (n === null ? "Dates not set" : `${n} ${n === 1 ? "night" : "nights"}`);
const dayText = (date: string | null) => (date ? formatDay(date, "d MMM") : "Not set");

/**
 * One button covers the card to open the stay; everything drawn above it lets taps through, so only the real controls
 * (status, log as expense) catch them.
 */
function Shell({ name, onOpen, className, children }: { name: string; onOpen: () => void; className: string; children: ReactNode }) {
  return (
    <article aria-label={name} className={cn("press-card relative flex h-full flex-col overflow-clip shadow-card", className)}>
      <button type="button" data-card-open onClick={onOpen} aria-label={`Open ${name}`} className="absolute inset-0 z-[1] focus-visible:-outline-offset-4" />
      <div className="pointer-events-none relative z-[2] flex flex-1 flex-col">{children}</div>
    </article>
  );
}

const Status = ({ children }: { children: ReactNode }) => <span className="pointer-events-auto w-fit">{children}</span>;
/** The log control gets its own surface, so it reads on paper and on dark cards too. */
const Footer = ({ children }: { children: ReactNode }) => (
  <div className="pointer-events-auto w-fit rounded-full bg-surface text-fg empty:hidden">{children}</div>
);

/** "Stay Pass": a boarding pass standing up, with a dark price stub. */
function Pass({ name, place, checkIn, checkOut, nights, price, onOpen, status, facts, footer }: Props) {
  const end = (title: string, date: string | null) => (
    <p>
      <span className={cn(small, "text-fg-muted")}>{title}</span>
      <b className="block font-display text-[40px] leading-none font-extrabold">{date ? formatDay(date, "d") : "–"}</b>
      <span className="font-mono text-xs font-bold text-teal">{date ? formatDay(date, "MMM") : "Not set"}</span>
    </p>
  );
  return (
    <Shell name={name} onOpen={onOpen} className={cn(radius, "bg-surface")}>
      <div className="flex flex-1 flex-col gap-2 px-5 pt-3 pb-5">
        <Status>{status}</Status>
        <h3 className="font-display text-[21px] leading-[1.12] font-extrabold tracking-tight">{name}</h3>
        {place && <p className="text-[13px] text-fg-muted">{place}</p>}
        <div className="mt-2 flex items-start justify-between gap-2">
          {end("Check-in", checkIn)}
          <div className="flex flex-1 flex-col items-center gap-1.5 pt-2">
            <span className="flex w-full items-center gap-2 text-teal" aria-hidden>
              <span className="flex-1 border-t-2 border-dashed border-line-strong" />
              <BedDouble className="size-[18px] shrink-0" />
              <span className="flex-1 border-t-2 border-dashed border-line-strong" />
            </span>
            <span className="text-center text-xs text-fg-muted">{nightsText(nights)}</span>
          </div>
          {end("Check-out", checkOut)}
        </div>
        {facts}
        <Footer>{footer}</Footer>
      </div>
      {price && (
        <div className="relative flex justify-between gap-3 border-t-2 border-dashed border-line-strong bg-board px-5 py-4 text-hero-fg">
          <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-ground" aria-hidden />
          <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-ground" aria-hidden />
          <p>
            <span className={small}>Per {price.unit}</span>
            <b className="font-mono text-[15px] text-board-digit">{price.amount}</b>
          </p>
          <p className="text-right">
            <span className={small}>Total</span>
            <b className="font-mono text-[15px] text-board-digit">{price.total ?? price.amount}</b>
          </p>
        </div>
      )}
    </Shell>
  );
}

/** "Key Card": a hotel key with a magnetic stripe. */
function KeyCard({ name, place, checkIn, checkOut, nights, price, onOpen, status, facts, footer }: Props) {
  return (
    <Shell name={name} onOpen={onOpen} className="lk-skey rounded-[calc(22px*var(--rs,1))] text-hero-fg">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <Status>{status}</Status>
        <span className="grid size-10 shrink-0 place-items-center rounded-[calc(12px*var(--rs,1))] bg-board/70" aria-hidden>
          <BedDouble className="size-5" />
        </span>
      </div>
      <div className="h-9 bg-board-seam" aria-hidden />
      <div className="flex flex-1 flex-col gap-2 px-4 pt-3 pb-4">
        <h3 className="font-display text-[21px] leading-[1.12] font-extrabold tracking-tight">{name}</h3>
        {place && <p className="text-[13px]">{place}</p>}
        {facts}
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 pt-3 font-mono text-[12.5px] font-semibold">
          <p>
            {checkIn ? `${dayText(checkIn)} → ${dayText(checkOut)} · ` : ""}
            {nightsText(nights)}
          </p>
          {price && (
            <p className="whitespace-nowrap">
              <b className="text-base text-board-digit">{price.amount}</b> / {price.unit}
              {price.total && <span className="block text-right text-[11px]">total {price.total}</span>}
            </p>
          )}
        </div>
        <Footer>{footer}</Footer>
      </div>
    </Shell>
  );
}

/** "Date Tiles": check-in and check-out as two calendar leaves with the nights between them. */
function Tiles({ name, place, checkIn, checkOut, nights, price, onOpen, status, facts, footer }: Props) {
  const leaf = (title: string, date: string | null) => (
    <p className="w-16 shrink-0 overflow-hidden rounded-[calc(14px*var(--rs,1))] bg-surface-2 text-center">
      <span className="sr-only">{title} </span>
      <span className={cn(small, "bg-teal-tint py-1 text-fg")}>{date ? formatDay(date, "MMM") : "–"}</span>
      <b className="block py-1 font-display text-2xl font-extrabold">{date ? formatDay(date, "d") : "–"}</b>
    </p>
  );
  return (
    <Shell name={name} onOpen={onOpen} className={cn(radius, "bg-surface")}>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-3 pb-4">
        <Status>{status}</Status>
        <h3 className="font-display text-[21px] leading-[1.12] font-extrabold tracking-tight">{name}</h3>
        {place && <p className="text-[13px] text-fg-muted">{place}</p>}
        <div className="my-2 flex items-center gap-2.5">
          {leaf("Check-in", checkIn)}
          <p className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-surface-2 p-1.5 text-center text-[13px] font-semibold text-fg-muted">
            <Moon className="size-4 shrink-0" aria-hidden />
            {nightsText(nights)}
          </p>
          {leaf("Check-out", checkOut)}
        </div>
        {facts}
        {price && (
          <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="whitespace-nowrap">
              <b className="font-mono text-lg">{price.amount}</b>
              <span className="text-[13px] text-fg-muted"> / {price.unit}</span>
            </span>
            {price.total && (
              <span className="text-[13px] whitespace-nowrap text-fg-muted">
                total <b className="font-mono text-fg">{price.total}</b>
              </span>
            )}
          </p>
        )}
        <Footer>{footer}</Footer>
      </div>
    </Shell>
  );
}

/** "Receipt": a paper booking slip with dotted leaders, the same paper in both themes. */
function Receipt({ name, place, checkIn, checkOut, nights, price, onOpen, status, facts, footer }: Props) {
  const line = (label: string, value: string, className?: string) => (
    <p className={cn("flex items-baseline gap-1.5 text-[13px]", className)}>
      <span>{label}</span>
      <span className="flex-1 border-b-2 border-dotted border-current opacity-35" aria-hidden />
      <b className="whitespace-nowrap">{value}</b>
    </p>
  );
  // The paper's torn edge hangs below it, so the article itself must not be clipped.
  return (
    <article aria-label={name} className="press-card lk-srec relative mb-2 flex h-full flex-col rounded-[calc(6px*var(--rs,1))] font-mono">
      <button type="button" data-card-open onClick={onOpen} aria-label={`Open ${name}`} className="lk-srec-open absolute inset-0 z-[1] focus-visible:-outline-offset-4" />
      <div className="pointer-events-none relative z-[2] flex flex-1 flex-col gap-1.5 p-5 pb-4">
        <h3 className="text-center font-mono text-[15px] font-extrabold tracking-[0.14em] uppercase">{name}</h3>
        {place && <p className="mb-2 text-center text-[11px] uppercase">{place}</p>}
        {line("CHECK-IN", dayText(checkIn).toUpperCase())}
        {line("CHECK-OUT", dayText(checkOut).toUpperCase())}
        {price?.total && nights !== null && line(`${nights} × ${price.amount}`, price.total)}
        {price && (
          <div className="mt-1 border-t-2 border-dashed border-current pt-2">
            {line(price.total || price.unit === "stay" ? "TOTAL" : "PER NIGHT", price.total ?? price.amount, "text-base! font-extrabold")}
          </div>
        )}
        <div className="mt-auto flex flex-col items-center gap-2 pt-2 font-sans">
          {facts}
          <Status>{status}</Status>
          <Footer>{footer}</Footer>
        </div>
      </div>
    </article>
  );
}

const CARDS = { pass: Pass, key: KeyCard, tiles: Tiles, receipt: Receipt };

export function StayCardLook({ look, ...props }: Props & { look: keyof typeof CARDS }) {
  const Card = CARDS[look];
  return <Card {...props} />;
}
