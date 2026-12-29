"use client";

import type { ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SwipeRow } from "@/components/ui/swipe-row";
import type { Row } from "@/lib/queries/table";
import { cn, safeHref } from "@/lib/utils";
import { KINDS } from "./ticket-rows";
import { networkOf, sumCosts } from "./transfer-data";
import { transferKind, type TransferKind } from "./transfer-kind";

type Transfer = Row<"transfers">;
type Actions = { onOpen: (t: Transfer) => void; onDelete: (t: Transfer) => void };

const kindOf = (t: Transfer) => transferKind(t.route, t.provider);

/** One transfer row with the usual tap, swipe and link, around whatever the look draws. */
function Line({ t, onOpen, onDelete, children }: Actions & { t: Transfer; children: ReactNode }) {
  const href = safeHref(t.link);
  return (
    <SwipeRow
      className="min-w-0"
      label={`${t.route}. Edit`}
      onOpen={() => onOpen(t)}
      onSwipeDelete={() => onDelete(t)}
      trailing={
        href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            className="relative grid size-11 shrink-0 place-items-center rounded-full text-teal hover:bg-surface-2"
            aria-label={`Open link for ${t.route} (new tab)`}
          >
            <ExternalLink className="size-5" aria-hidden />
          </a>
        )
      }
    >
      {children}
    </SwipeRow>
  );
}

function Price({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <span className="max-w-[38%] shrink-0 rounded-lg bg-board px-3 py-1 text-right font-mono text-[13px] font-extrabold break-words text-board-digit">
      {text}
    </span>
  );
}

function Text({ title, note }: { title: string; note: string }) {
  return (
    <span className="min-w-0 flex-1 break-words">
      <span className="block font-semibold">{title}</span>
      {note && <span className="block truncate text-[13px] text-fg-muted">{note}</span>}
    </span>
  );
}

const noteOf = (t: Transfer) => [KINDS[kindOf(t)].label, t.provider].filter(Boolean).join(" · ");

/** "Itinerary Legs": a dotted line of legs, each with its mode icon and its price as a board tile. */
function Legs({ transfers, ...actions }: Actions & { transfers: Transfer[] }) {
  return (
    <ul className="lk-xrows lk-xlegs mt-3 space-y-1">
      {transfers.map((t) => {
        const kind = kindOf(t);
        const { Icon } = KINDS[kind];
        return (
          <Line key={t.id} t={t} {...actions}>
            <span data-kind={kind} className="lk-ticket-mode relative z-10 grid size-11 shrink-0 place-items-center rounded-full">
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <Text title={t.route} note={noteOf(t)} />
            <Price text={t.cost_text} />
          </Line>
        );
      })}
    </ul>
  );
}

/** "Route Network": the places as numbered nodes, with the transfers that join them drawn in between. */
function Network({ transfers, ...actions }: Actions & { transfers: Transfer[] }) {
  const { cities, legs, loose } = networkOf(transfers);
  const node = (name: string) => (
    <p className="flex max-w-full items-center gap-2.5 font-display font-extrabold">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-board font-mono text-board-digit">
        {cities.indexOf(name) + 1}
      </span>
      <span className="min-w-0 break-words">{name}</span>
    </p>
  );
  const rows = (items: Transfer[]) => (
    <ul className="lk-xrows rounded-[calc(18px*var(--rs,1))] bg-soft px-2 [--row-bg:var(--soft)]">
      {items.map((t) => {
        const { Icon } = KINDS[kindOf(t)];
        return (
          <Line key={t.id} t={t} {...actions}>
            <Icon className="size-[18px] shrink-0 text-teal" aria-hidden />
            <Text title={t.route} note={noteOf(t)} />
            <Price text={t.cost_text} />
          </Line>
        );
      })}
    </ul>
  );
  return (
    <div className="mt-3 space-y-2">
      {legs.map((leg, i) => (
        <div key={`${leg.from}|${leg.to}`} className="space-y-2">
          {legs[i - 1]?.to !== leg.from && node(leg.from)}
          <div className="lk-xwire ml-5 pl-6">{rows(leg.items)}</div>
          {node(leg.to)}
        </div>
      ))}
      {loose.length > 0 && rows(loose)}
    </div>
  );
}

/** "Grouped by Mode": one card per kind of transport, with its count and, when the prices add up, a subtotal. */
function Modes({ transfers, ...actions }: Actions & { transfers: Transfer[] }) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
      {(Object.keys(KINDS) as TransferKind[]).map((kind) => {
        const list = transfers.filter((t) => kindOf(t) === kind);
        if (!list.length) return null;
        const { label, Icon } = KINDS[kind];
        const subtotal = sumCosts(list.map((t) => t.cost_text));
        return (
          <div key={kind} className="min-w-0 rounded-[calc(22px*var(--rs,1))] bg-soft p-3">
            <h3 className="flex flex-wrap items-center gap-2.5 font-display text-[17px] font-extrabold">
              <span data-kind={kind} className="lk-ticket-mode grid size-8 shrink-0 place-items-center rounded-[10px]">
                <Icon className="size-4" aria-hidden />
              </span>
              {label}
              <span className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs text-fg-muted">{list.length}</span>
              {subtotal && <span className="ml-auto font-mono text-sm">{subtotal}</span>}
            </h3>
            <ul className="lk-xrows mt-1 [--row-bg:var(--soft)]">
              {list.map((t) => (
                <Line key={t.id} t={t} {...actions}>
                  <Text title={t.route} note={t.provider ?? ""} />
                  {t.cost_text && (
                    <span className="max-w-[38%] shrink-0 text-right font-mono text-[13px] font-extrabold break-words">
                      {t.cost_text}
                    </span>
                  )}
                </Line>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** "Cost Board": a departure board of every transfer with its price, and the total when the prices add up. */
function CostBoard({ transfers, ...actions }: Actions & { transfers: Transfer[] }) {
  const total = sumCosts(transfers.map((t) => t.cost_text));
  const priced = transfers.filter((t) => t.cost_text?.trim()).length;
  const head = "font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase";
  return (
    <div className="dark lk-night mt-3 rounded-[calc(18px*var(--rs,1))] bg-board p-3 [--row-bg:var(--board)]">
      <p aria-hidden className={cn(head, "flex justify-between px-1 pb-1")}>
        <span>Route</span>
        <span>Price</span>
      </p>
      <ul className="lk-xrows">
        {transfers.map((t) => (
          <Line key={t.id} t={t} {...actions}>
            <span className="min-w-0 flex-1 font-mono text-[13px] break-words">
              <span className="block font-bold">{t.route}</span>
              <span className="block truncate text-fg-muted">{noteOf(t)}</span>
            </span>
            <span className="max-w-[38%] shrink-0 text-right font-mono text-sm font-extrabold break-words text-board-digit">
              {t.cost_text || "—"}
            </span>
          </Line>
        ))}
      </ul>
      {priced > 0 && (
        <p className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 pt-2 font-mono text-[15px] font-extrabold text-board-digit">
          {total ? (
            <>
              <span className="inline-flex items-center gap-2">
                Total <ArrowRight className="size-4" aria-hidden />
              </span>
              <span>{total}</span>
            </>
          ) : (
            <span className="text-[13px] font-bold text-fg-muted">No total: the prices are written in different ways.</span>
          )}
        </p>
      )}
    </div>
  );
}

const LOOKS: Record<string, typeof Legs> = { legs: Legs, network: Network, mode: Modes, board: CostBoard };

export default function TransferLook({
  variant,
  ...props
}: Actions & { variant: string; transfers: Transfer[] }) {
  const Look = LOOKS[variant] ?? Legs;
  return <Look {...props} />;
}
