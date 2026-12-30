"use client";

import { ToggleGroup } from "radix-ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pill toggle (e.g. PHP / VND, Light / System / Dark). Always has exactly one value. */
export function Segmented<V extends string>({
  value,
  onChange,
  options,
  label,
  className,
  itemClassName,
}: {
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string; icon?: ReactNode }[];
  label: string;
  className?: string;
  /** Extra classes for every option, e.g. tighter padding when three labels must share a phone's width. */
  itemClassName?: string;
}) {
  const group = useRef<HTMLDivElement>(null);
  const was = useRef<{ left: number; width: number } | null>(null);
  // In a sheet the pill slides from the old choice to the new one (it is not shown on pages: see app/sheets.css).
  useLayoutEffect(() => {
    const thumb = group.current?.querySelector<HTMLElement>(".seg-thumb");
    const item = thumb?.parentElement;
    if (!thumb || !item || item.offsetWidth === 0) return;
    const from = was.current;
    was.current = { left: item.offsetLeft, width: item.offsetWidth };
    if (!from || from.left === item.offsetLeft || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    thumb.animate(
      [{ translate: `${from.left - item.offsetLeft}px 0`, width: `${from.width}px` }, { translate: "0 0", width: `${item.offsetWidth}px` }],
      { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }, [value]);
  return (
    <ToggleGroup.Root
      ref={group}
      type="single"
      value={value}
      onValueChange={(v) => v && onChange(v as V)}
      aria-label={label}
      className={cn("inline-flex rounded-full bg-surface-2 p-1", className)}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          className={cn(
            "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold text-fg-muted transition-colors data-[state=on]:bg-surface data-[state=on]:text-fg data-[state=on]:shadow-[0_1px_3px_rgb(0_0_0/0.16)] dark:data-[state=on]:bg-ink dark:data-[state=on]:text-ground dark:data-[state=on]:shadow-none",
            itemClassName,
          )}
        >
          {o.value === value && <span className="seg-thumb" aria-hidden />}
          {o.icon}
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
