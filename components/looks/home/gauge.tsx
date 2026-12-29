"use client";

import Link from "next/link";
import { useReadiness } from "@/components/home/home-cards";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ARC = "M20 100A80 80 0 0 1 180 100";
const LENGTH = Math.PI * 80;

/** Home "Getting ready", "Gauge": one half dial for everything, with each count (and its link) below. */
export function ReadinessGauge({ className }: { className?: string }) {
  const items = useReadiness();
  const done = items.reduce((n, i) => n + i.p.done, 0);
  const total = items.reduce((n, i) => n + i.p.total, 0);
  const part = total ? Math.min(1, done / total) : 0;

  return (
    <Card className={cn("rounded-[calc(28px*var(--rs,1))] p-5", className)}>
      <CardTitle>Getting ready</CardTitle>
      <div
        role="progressbar"
        aria-label="Getting ready overall"
        aria-valuenow={Math.round(part * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mx-auto mt-3 max-w-64 text-center"
      >
        <div className="relative">
          <svg viewBox="0 0 200 110" className="w-full" aria-hidden>
            <path d={ARC} fill="none" stroke="var(--line-strong)" strokeWidth="14" strokeLinecap="round" />
            {part > 0 && (
              <path
                d={ARC}
                fill="none"
                stroke="var(--warn)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={LENGTH}
                strokeDashoffset={LENGTH * (1 - part)}
              />
            )}
          </svg>
          <span className="absolute inset-x-0 bottom-1 font-display text-3xl font-extrabold">
            {Math.round(part * 100)}%
          </span>
        </div>
        <span className="block text-xs font-bold text-fg-muted">
          {total ? `${done} of ${total} done` : "Nothing yet"}
        </span>
      </div>
      <ul className="mt-2 text-sm">
        {items.map(({ label, href, p }) => (
          <li key={label}>
            <Link href={href} className="flex min-h-11 items-center justify-between gap-2 rounded-lg">
              <span className="text-fg-muted">{label}</span>
              <span className="font-mono tabular-nums">{p.total ? `${p.done} of ${p.total}` : "Nothing yet"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
