"use client";

import { cn } from "@/lib/utils";

const label = "font-mono text-[11px] font-bold tracking-[0.14em] uppercase";
const RING = 2 * Math.PI * 34;

function Ring({ share, figure, className }: { share: number; figure: number; className: string }) {
  const p = Math.min(1, Math.max(0, share));
  return (
    <span className="relative grid shrink-0 place-items-center" aria-hidden>
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r="34" fill="none" strokeWidth="8" className="stroke-line-strong" />
        {p > 0 && (
          <circle
            cx="42"
            cy="42"
            r="34"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - p)}
            transform="rotate(-90 42 42)"
            className={className}
          />
        )}
      </svg>
      <b className="absolute font-display text-[22px] font-extrabold">{figure}</b>
    </span>
  );
}

/** Departure-board characters: digits on their own flaps. Read out as the plain value. */
function Flaps({ value }: { value: string }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span className="flex flex-wrap items-center gap-[3px] font-mono text-[19px] font-extrabold text-board-digit" aria-hidden>
        {value.split("").map((c, i) =>
          /\d/.test(c) ? (
            <span key={i} className="lk-sflap grid h-8 w-[22px] place-items-center rounded-[calc(5px*var(--rs,1))]">
              {c}
            </span>
          ) : (
            <span key={i} className="min-w-[6px] text-center">
              {c}
            </span>
          ),
        )}
      </span>
    </>
  );
}

/** "Progress Rings", "Big Total", "Sentence" and "Flap Board": the same figures as today. */
export function StaySummaryLook({
  look,
  count,
  total,
  nights,
  needed,
  nightsText,
  booked,
  active,
}: {
  look: "rings" | "big" | "sentence" | "board";
  count: number;
  total: string;
  nights: number;
  needed: number | null;
  nightsText: string;
  booked: number;
  active: number;
}) {
  const stays = `${count} ${count === 1 ? "stay" : "stays"}`;
  const bookedText = `${booked} of ${active}`;

  if (look === "rings")
    return (
      <div className="flex flex-1 flex-wrap items-center gap-x-7 gap-y-4 rounded-[calc(26px*var(--rs,1))] bg-surface px-5 py-4 shadow-card">
        <p className="flex items-center gap-3">
          <Ring share={needed ? nights / needed : 0} figure={nights} className="stroke-teal" />
          <span className="text-[13px] font-bold text-fg-muted">
            <span className="sr-only">{nights} </span>
            {needed !== null ? `of ${needed} nights` : "nights"} covered
          </span>
        </p>
        <p className="flex items-center gap-3">
          <Ring share={active ? booked / active : 0} figure={booked} className="stroke-board-digit" />
          <span className="text-[13px] font-bold text-fg-muted">
            <span className="sr-only">{booked} </span>of {active} stays booked
          </span>
        </p>
        <p className="ml-auto text-right">
          <span className={cn(label, "block text-fg-muted")}>Total stays</span>
          <b className="font-display text-[26px] font-extrabold whitespace-nowrap">{total}</b>
        </p>
      </div>
    );

  if (look === "big")
    return (
      <div className="lk-shero flex-1 rounded-[calc(28px*var(--rs,1))] px-6 py-5 text-hero-fg">
        <p className={label}>Total stays</p>
        <p className="mt-1 mb-2 font-display text-[44px] leading-tight font-extrabold tracking-tight">{total}</p>
        <p className="flex flex-wrap gap-2.5 text-[13.5px] font-semibold">
          <span className="rounded-full bg-board/70 px-3.5 py-1">{nightsText} nights covered</span>
          <span className="rounded-full bg-board/70 px-3.5 py-1">{bookedText} booked</span>
        </p>
      </div>
    );

  if (look === "sentence")
    return (
      <p className="flex-1 py-1 text-[15px] text-fg-muted">
        <b className="text-fg">{stays}</b> · {total} · {nightsText} nights covered · {bookedText} booked
      </p>
    );

  return (
    <dl className="flex flex-1 flex-wrap gap-x-7 gap-y-3 rounded-[calc(24px*var(--rs,1))] bg-board px-5 py-4 text-hero-fg shadow-card">
      {[
        ["Total", total],
        ["Nights", nightsText],
        ["Booked", bookedText],
      ].map(([name, value]) => (
        <div key={name}>
          <dt className={cn(label, "mb-1.5")}>{name}</dt>
          <dd>
            <Flaps value={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
