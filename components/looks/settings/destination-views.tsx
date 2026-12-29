"use client";

import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

type Dest = Row<"destinations">;

const COLORS = ["var(--c-transport)", "var(--c-stay)", "var(--c-food)", "var(--c-sight)"];
const color = (i: number) => COLORS[i % COLORS.length];
const nights = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;
const place = (d: Dest) => [d.city, d.country].filter(Boolean).join(", ");
const unmapped = (d: Dest) => d.lat === null || d.lng === null;

/** The destination list in its other looks. Every destination stays a button that opens its edit sheet. */
export function DestinationViews({
  kind,
  dests,
  onEdit,
  limit,
}: {
  kind: "step" | "cards" | "line" | "bar" | "chips";
  dests: Dest[];
  onEdit: (d: Dest) => void;
  limit?: number;
}) {
  const shown = dests.slice(0, limit);
  const props = (d: Dest) => ({
    type: "button" as const,
    onClick: () => onEdit(d),
    "aria-label": `Edit ${d.city}`,
    title: unmapped(d) ? "No coordinates" : undefined,
  });
  const noMap = (d: Dest) => unmapped(d) && <span className="block text-xs text-fg-muted">no coordinates</span>;

  if (kind === "step")
    return (
      <ol className="mt-3 flex flex-wrap gap-y-3">
        {shown.map((d, i) => (
          <li key={d.id} className="relative min-w-0 flex-[1_1_5.5rem]">
            {shown.length > 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-5 border-t-[3px] border-dotted border-line-strong",
                  i === 0 ? "left-1/2" : "left-0",
                  i === shown.length - 1 ? "right-1/2" : "right-0",
                )}
              />
            )}
            <button {...props(d)} className="relative flex min-h-11 w-full min-w-0 flex-col items-center gap-1 rounded-xl px-1 text-center hover:bg-surface-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal font-mono text-sm font-extrabold text-teal-ink">
                {i + 1}
              </span>
              <span className="max-w-full font-bold break-words">{d.city}</span>
              <span className="text-xs text-fg-muted">{nights(d.nights)}</span>
              {noMap(d)}
            </button>
          </li>
        ))}
      </ol>
    );

  if (kind === "cards")
    return (
      <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2.5">
        {shown.map((d, i) => (
          <li key={d.id} className="min-w-0">
            <button
              {...props(d)}
              className="flex h-full w-full flex-col items-start rounded-[calc(20px*var(--rs,1))] p-3.5 text-left"
              style={{ background: `color-mix(in srgb, ${color(i)} 15%, var(--surface))` }}
            >
              <span className="font-mono text-[11px] font-bold text-fg-muted">{i + 1}</span>
              <span className="font-display text-[34px] leading-tight font-extrabold">{d.nights}</span>
              <span className="max-w-full text-[13px] break-words">
                {d.nights === 1 ? "night" : "nights"} in {d.city}
              </span>
              {noMap(d)}
            </button>
          </li>
        ))}
      </ul>
    );

  if (kind === "line")
    return (
      <ol className="mt-3">
        {shown.map((d, i) => (
          <li key={d.id} className="relative min-w-0 pl-7">
            {shown.length > 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[7px] border-l-[3px] border-dotted border-line-strong",
                  i === 0 ? "top-1/2" : "top-0",
                  i === shown.length - 1 ? "bottom-1/2" : "bottom-0",
                )}
              />
            )}
            <span aria-hidden className="absolute top-1/2 left-0 size-[17px] -translate-y-1/2 rounded-full bg-teal" />
            <button {...props(d)} className="flex min-h-14 w-full min-w-0 flex-col justify-center rounded-xl px-2 text-left hover:bg-surface-2">
              <span className="max-w-full truncate font-bold">{place(d)}</span>
              <span className="text-xs text-fg-muted">
                {nights(d.nights)}
                {unmapped(d) && " · no coordinates"}
              </span>
            </button>
          </li>
        ))}
      </ol>
    );

  if (kind === "bar")
    return (
      <div className="mt-3">
        <div className="flex h-11 gap-[3px] overflow-hidden rounded-[calc(16px*var(--rs,1))] bg-surface-2" aria-hidden>
          {dests.map((d, i) =>
            d.nights > 0 ? (
              <span
                key={d.id}
                className="flex min-w-0 items-center justify-center px-1 text-xs font-bold text-surface"
                style={{ flex: `${d.nights} 1 0`, background: color(i) }}
              >
                <span className="truncate">{d.city}</span>
              </span>
            ) : null,
          )}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-2">
          {shown.map((d, i) => (
            <li key={d.id} className="max-w-full min-w-0">
              <button {...props(d)} className="flex min-h-11 max-w-full items-center gap-2 rounded-full px-2 text-sm text-fg-muted hover:bg-surface-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: color(i) }} aria-hidden />
                <span className="truncate">
                  {d.city} · {d.nights}
                  {unmapped(d) && " · no coordinates"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {shown.map((d, i) => (
        <li key={d.id} className="max-w-full min-w-0">
          <button
            {...props(d)}
            className="flex min-h-11 max-w-full items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 text-sm font-bold"
            style={{ background: `color-mix(in srgb, ${color(i)} 18%, var(--surface))` }}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs text-surface" style={{ background: color(i) }}>
              {i + 1}
            </span>
            <span className="truncate">{place(d)}</span>
            <span className="shrink-0 font-mono text-[11px] text-fg-muted">{d.nights}n</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
