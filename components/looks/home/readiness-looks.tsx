"use client";

import Link from "next/link";
import { useReadiness } from "@/components/home/home-cards";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ReadyLook = "rings" | "tiles" | "dots" | "table";

type Items = ReturnType<typeof useReadiness>;

const count = (p: Items[number]["p"]) => (p.total ? `${p.done} of ${p.total}` : "Nothing yet");
const share = (p: Items[number]["p"]) => (p.total ? Math.min(1, p.done / p.total) : 0);

function Rings({ items }: { items: Items }) {
  const length = 2 * Math.PI * 27;
  return (
    <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(84px,1fr))] gap-x-1.5 gap-y-2.5">
      {items.map(({ label, href, p }) => (
        <li key={label}>
          <Link href={href} className="flex flex-col items-center rounded-lg text-center">
            <span className="relative grid size-16 place-items-center" aria-hidden>
              <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
                <circle cx="32" cy="32" r="27" fill="none" stroke="var(--line-strong)" strokeWidth="6" />
                {p.done > 0 && (
                  <circle
                    cx="32"
                    cy="32"
                    r="27"
                    fill="none"
                    stroke="var(--teal)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={length}
                    strokeDashoffset={length * (1 - share(p))}
                  />
                )}
              </svg>
              <span className="font-display text-[17px] font-extrabold">{p.done}</span>
            </span>
            <span className="mt-1 text-xs leading-tight">{label}</span>
            <span className="sr-only">: {count(p)}</span>
            <span className="text-xs text-fg-muted" aria-hidden>
              {p.total ? `of ${p.total}` : "Nothing yet"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const TILE = ["var(--chart-4)", "var(--chart-3)", "var(--chart-1)", "var(--chart-5)", "var(--chart-6)"];

function Tiles({ items }: { items: Items }) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-2.5">
      {items.map(({ label, href, p }, i) => (
        <li key={label}>
          <Link
            href={href}
            className="flex h-full flex-col gap-0.5 rounded-[calc(18px*var(--rs,1))] p-3.5"
            style={{ background: `color-mix(in srgb, ${TILE[i % TILE.length]} 14%, var(--surface))` }}
          >
            <span className="font-display text-[28px] leading-none font-extrabold">
              {p.total ? p.done : "–"}
              {p.total > 0 && <span className="text-sm text-fg-muted">/{p.total}</span>}
              <span className="sr-only">{p.total ? "" : " Nothing yet"}</span>
            </span>
            <span className="text-[13px] text-fg-muted">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** One dot per thing to do; past 20 the dots stand for the share done. */
function Dots({ items }: { items: Items }) {
  return (
    <ul className="mt-2">
      {items.map(({ label, href, p }) => {
        const n = Math.min(p.total, 20);
        const on = Math.round(n * share(p));
        return (
          <li key={label}>
            <Link href={href} className="grid min-h-11 grid-cols-[104px_1fr_auto] items-center gap-2.5 rounded-lg text-[13px]">
              <span>{label}</span>
              <span className="flex flex-wrap gap-[3px]" aria-hidden>
                {Array.from({ length: n }, (_, i) => (
                  <span key={i} className={cn("size-[9px] rounded-full", i < on ? "bg-teal" : "bg-line-strong")} />
                ))}
              </span>
              <span className="font-mono text-xs text-fg-muted tabular-nums">{count(p)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Table({ items }: { items: Items }) {
  return (
    <table className="mt-2 w-full text-[13px]">
      <tbody>
        {items.map(({ label, href, p }) => (
          <tr key={label}>
            <th scope="row" className="w-2/5 text-left font-semibold">
              <Link href={href} className="flex min-h-11 items-center rounded-lg">
                {label}
              </Link>
            </th>
            <td aria-hidden>
              <span className="block h-2 overflow-hidden rounded-full bg-line-strong">
                <span className="block h-full bg-teal" style={{ width: `${share(p) * 100}%` }} />
              </span>
            </td>
            <td className="pl-3 text-right font-mono whitespace-nowrap text-fg-muted tabular-nums">{count(p)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const LOOKS = { rings: Rings, tiles: Tiles, dots: Dots, table: Table };

export function ReadinessVariant({ look, className }: { look: ReadyLook; className?: string }) {
  const items = useReadiness();
  const Look = LOOKS[look];
  return (
    <Card className={cn("rounded-[calc(28px*var(--rs,1))] p-5", className)}>
      <CardTitle>Getting ready</CardTitle>
      <Look items={items} />
    </Card>
  );
}
