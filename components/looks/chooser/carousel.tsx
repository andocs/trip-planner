"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Option = { id: string; name: string; isDefault: boolean };

const STEP =
  "grid size-11 shrink-0 place-items-center rounded-[calc(12px*var(--rs,1))] bg-soft disabled:cursor-default disabled:opacity-40";

/** How far the track scrolls to show slide `i`; null if there is no such slide. */
function leftOf(track: HTMLDivElement | null, i: number): number | null {
  const slides = track?.children as HTMLCollectionOf<HTMLElement> | undefined;
  return slides?.[i] ? slides[i].offsetLeft - slides[0].offsetLeft : null;
}

/** One large slide per option. Sliding only previews; the button under it saves. Key it by page and part. */
export function Carousel({
  label,
  options,
  selected,
  disabled,
  onUse,
  render,
}: {
  label: string;
  options: Option[];
  selected: string;
  disabled: boolean;
  onUse: (id: string) => void;
  render: (id: string) => ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [first] = useState(() => Math.max(0, options.findIndex((o) => o.id === selected)));
  const [index, setIndex] = useState(first);
  const [height, setHeight] = useState<number>();
  const current = options[index] ?? options[0];

  // Start on the saved option, without animation.
  useLayoutEffect(() => {
    const left = leftOf(track.current, first);
    if (left !== null && track.current) track.current.scrollLeft = left;
  }, [first]);

  // The track is as tall as the slide in view (previews load late and differ in height).
  useEffect(() => {
    const slide = track.current?.children[index] as HTMLElement | undefined;
    if (!slide) return;
    const observer = new ResizeObserver(() => setHeight(slide.offsetHeight + 6));
    observer.observe(slide);
    return () => observer.disconnect();
  }, [index]);

  const go = (i: number) => {
    const left = leftOf(track.current, i);
    if (left === null) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  };

  const mine = current.id === selected;

  return (
    <div
      className="min-w-0"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(index + (e.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div
        ref={track}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label} options`}
        onScroll={(e) => {
          const step = leftOf(e.currentTarget, 1);
          if (!step) return;
          const i = Math.round(e.currentTarget.scrollLeft / step);
          if (options[i]) setIndex(i);
        }}
        style={{ height }}
        className="relative flex snap-x snap-mandatory items-start gap-3 overflow-x-auto overflow-y-hidden p-[3px] transition-[height] [scrollbar-width:none] motion-reduce:transition-none [&::-webkit-scrollbar]:hidden"
      >
        {options.map((o, i) => (
          <div
            key={o.id}
            role="group"
            aria-label={o.name}
            className={cn(
              "w-full min-w-0 shrink-0 snap-start rounded-[calc(18px*var(--rs,1))] bg-soft p-2",
              o.id === selected && "ring-3 ring-ink ring-inset",
            )}
          >
            <div className="flex items-baseline gap-2 px-1 pt-0.5 pb-2">
              <b className="flex-1">{o.name}</b>
              {o.isDefault && <span className="text-xs font-bold text-muted">Default</span>}
              {o.id === selected && <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-surface">Selected</span>}
            </div>
            <div className="max-h-[420px] overflow-hidden rounded-[calc(12px*var(--rs,1))] bg-ground p-2 [contain:paint]">
              {Math.abs(i - index) <= 1 ? render(o.id) : <div className="h-24" />}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <button type="button" className={STEP} aria-label="Previous look" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <div aria-live="polite" className="min-w-0 flex-1 text-center">
          <b className="block">{current.name}</b>
          <span className="text-sm text-muted">
            {index + 1} of {options.length}
          </span>
        </div>
        <button
          type="button"
          className={STEP}
          aria-label="Next look"
          disabled={index === options.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="flex flex-wrap justify-center">
        {options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            aria-label={o.name}
            aria-current={i === index}
            onClick={() => go(i)}
            className="grid h-11 w-7 place-items-center"
          >
            <span className={cn("h-2 rounded-full", i === index ? "w-5 bg-ink" : "w-2 bg-muted")} />
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={disabled || mine}
        onClick={() => onUse(current.id)}
        className="mt-1.5 min-h-11 w-full rounded-[calc(12px*var(--rs,1))] bg-ink px-3.5 font-semibold text-surface disabled:cursor-default disabled:bg-soft disabled:text-muted"
      >
        {mine ? "Selected" : `Use ${current.name}`}
      </button>
    </div>
  );
}
