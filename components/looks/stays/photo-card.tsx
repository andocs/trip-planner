"use client";

import { BedDouble, ImageOff, Images } from "lucide-react";
import type { ReactNode } from "react";
import { PhotoCredit } from "@/components/photos/photo-credit";
import { PhotoImg } from "@/components/photos/photo-img";
import { creditText, sourceLabel } from "@/lib/photos/shared";
import type { ImageRow } from "@/lib/queries/images";

/**
 * "Photo Overlay" stay card: the photo fills the card and everything else sits on it. One button covers the card to open
 * the stay; the text above it lets taps through, so only real controls (status, log as expense) catch them.
 */
export function PhotoStayCard({
  name,
  place,
  dates,
  images,
  urlOf,
  onOpen,
  status,
  price,
  facts,
  footer,
}: {
  name: string;
  place: string;
  dates: string;
  images: ImageRow[];
  urlOf: (row: ImageRow) => string | null;
  onOpen: () => void;
  status: ReactNode;
  /** null when the stay has no total. */
  price: { amount: string; unit: "night" | "stay"; total: string | null } | null;
  facts: ReactNode;
  footer: ReactNode;
}) {
  const cover = images[0];
  const unavailable = (
    <span className="lk-scard-empty absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[13px] font-bold">
      {cover ? <ImageOff className="size-10" aria-hidden /> : <BedDouble className="size-14 opacity-60" strokeWidth={1.6} aria-hidden />}
      {cover ? "Photo unavailable" : "No photo yet"}
    </span>
  );
  return (
    <article aria-label={name} className="press-card relative flex aspect-[4/5] h-full flex-col overflow-clip rounded-[calc(26px*var(--rs,1))] text-hero-fg shadow-card">
      <div className="absolute inset-0">
        {cover ? (
          <PhotoImg src={urlOf(cover)} alt={`Photo of ${name}`} className="absolute inset-0 size-full" fallback={unavailable} />
        ) : (
          unavailable
        )}
        <span className="lk-scard-scrim absolute inset-0" aria-hidden />
      </div>
      <button
        type="button"
        data-card-open
        onClick={onOpen}
        aria-label={`Open ${name}`}
        className="absolute inset-0 z-[1] rounded-[calc(26px*var(--rs,1))] focus-visible:-outline-offset-4"
      />
      {/* Wraps: the widest status look and the price don't fit side by side on a narrow card. */}
      <div className="pointer-events-none relative z-[2] flex flex-wrap items-start justify-between gap-3 p-3.5">
        <span className="pointer-events-auto">{status}</span>
        {price && (
          <p className="ml-auto rounded-2xl bg-board/80 px-3 py-1.5 text-right font-mono text-[12px] leading-tight">
            <span className="block whitespace-nowrap">
              <b className="text-[14px]">{price.amount}</b> / {price.unit}
            </span>
            {price.total && <span className="block whitespace-nowrap">total {price.total}</span>}
          </p>
        )}
      </div>
      <div className="pointer-events-none relative z-[2] mt-auto flex flex-col gap-1.5 p-4 pt-10">
        <h3 className="font-display text-[21px] leading-[1.1] font-extrabold tracking-tight">{name}</h3>
        {place && <p className="truncate text-[13px]">{place}</p>}
        <p className="text-[13px] font-bold">{dates}</p>
        {facts}
        <div className="pointer-events-auto w-fit empty:hidden">{footer}</div>
        {cover && (
          <p className="flex items-center gap-2 text-[11px]">
            <PhotoCredit src={urlOf(cover)} className="min-w-0 px-2 py-0.5 text-[11px]">
              <span className="truncate">{creditText(cover) ?? sourceLabel(cover)}</span>
            </PhotoCredit>
            {images.length > 1 && (
              <span className="inline-flex shrink-0 items-center gap-1">
                <Images className="size-3" aria-hidden />
                <span className="sr-only">Photos: </span>
                {images.length}
              </span>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
