"use client";

import { Check } from "lucide-react";
import { useCanEdit } from "@/components/trip-gate";
import { Avatar } from "@/components/ui/avatar";
import { CheckButton } from "@/components/ui/check";
import { SwipeRow } from "@/components/ui/swipe-row";
import { formatMoney } from "@/lib/format";
import type { Row } from "@/lib/queries/table";
import { cn } from "@/lib/utils";

type GiftRow = Row<"gifts">;

/** "Gift Cards", "Luggage Tags", "Table", "Receipt" and "People Chips". */
export function GiftList({
  variant,
  gifts,
  currency,
  onOpen,
  onRemove,
  onToggle,
}: {
  variant: string;
  gifts: GiftRow[];
  currency: string;
  onOpen: (g: GiftRow) => void;
  onRemove: (g: GiftRow) => void;
  onToggle: (g: GiftRow, bought: boolean) => void;
}) {
  const canEdit = useCanEdit();
  const money = (g: GiftRow) => (g.budget === null ? null : formatMoney(g.budget, currency));
  const name = (g: GiftRow) => `Bought: ${g.gift} for ${g.for_whom}`;
  const row = (g: GiftRow) => ({
    label: `${g.gift} for ${g.for_whom}. Edit`,
    onOpen: () => onOpen(g),
    onSwipeDelete: () => onRemove(g),
  });
  const check = (g: GiftRow) => (
    <CheckButton checked={g.bought} onChange={(b) => onToggle(g, b)} label={name(g)} className="ml-1" />
  );
  const gift = (g: GiftRow) => cn("text-fg-muted", g.bought && "line-through");

  if (variant === "tags")
    return (
      <ul className="pk-gift-grid pk-gift-tags">
        {gifts.map((g) => (
          <SwipeRow
            key={g.id}
            {...row(g)}
            className="pk-tag"
            below={
              <div className="px-4 pb-4">
                {canEdit ? (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={g.bought}
                    aria-label={name(g)}
                    onClick={() => onToggle(g, !g.bought)}
                    className="pk-mark"
                  >
                    {g.bought && <Check className="size-4" aria-hidden />}
                    {g.bought ? "Bought" : "Mark bought"}
                  </button>
                ) : (
                  <span className="text-sm font-semibold text-fg-muted">{g.bought ? "Bought" : "To buy"}</span>
                )}
              </div>
            }
          >
            <span className="min-w-0 flex-1 px-3">
              <span className="block font-mono text-xs font-bold tracking-widest text-fg-muted">FOR</span>
              <span className="block font-display text-lg font-extrabold break-words">{g.for_whom}</span>
              <span className={cn("block text-sm break-words", gift(g))}>{g.gift}</span>
              {g.budget !== null && <span className="block text-sm font-semibold tabular-nums">{money(g)}</span>}
            </span>
          </SwipeRow>
        ))}
      </ul>
    );

  if (variant === "table")
    return (
      <div className="pk-gift-table">
        <div className="flex gap-3 px-3 pt-3 pb-1 font-mono text-xs font-bold tracking-widest text-fg-muted" aria-hidden>
          <span className="w-10 shrink-0" />
          <span className="pk-cols flex-1">
            <span>FOR</span>
            <span>GIFT</span>
          </span>
          <span className="w-16 text-right">STATUS</span>
        </div>
        <ul className="divide-y divide-border px-2 pb-2">
          {gifts.map((g) => (
            <SwipeRow
              key={g.id}
              {...row(g)}
              leading={check(g)}
              trailing={
                <span className="w-16 shrink-0 text-right text-sm text-fg-muted">{g.bought ? "Bought" : "To buy"}</span>
              }
            >
              <span className="pk-cols min-w-0 flex-1 text-sm">
                <span className="min-w-0 font-semibold break-words">{g.for_whom}</span>
                <span className={cn("min-w-0 break-words", gift(g))}>
                  {g.gift}
                  {g.budget !== null && <span className="block tabular-nums">{money(g)}</span>}
                </span>
              </span>
            </SwipeRow>
          ))}
        </ul>
      </div>
    );

  if (variant === "receipt")
    return (
      <div className="pk-paper pk-receipt">
        <h2 className="text-center font-mono text-base font-extrabold tracking-[0.3em]">PASALUBONG</h2>
        <p className="mb-2 text-center text-xs text-fg-muted">GIFTS TO BRING HOME</p>
        <ul>
          {gifts.map((g) => (
            <SwipeRow key={g.id} {...row(g)} leading={check(g)}>
              <span className={cn("flex min-w-0 flex-1 items-baseline gap-1.5 text-sm", g.bought && "line-through")}>
                <span className="max-w-[45%] min-w-0 font-bold break-words uppercase">{g.for_whom}</span>
                <span className="pk-leader" aria-hidden />
                <span className="max-w-[50%] min-w-0 text-right break-words">
                  {g.gift}
                  {g.budget !== null && <span className="block tabular-nums">{money(g)}</span>}
                </span>
              </span>
            </SwipeRow>
          ))}
        </ul>
        <p className="mt-3 flex justify-between border-t-2 border-dashed border-border pt-3 font-extrabold">
          <span>BOUGHT</span>
          <span>
            {gifts.filter((g) => g.bought).length} / {gifts.length}
          </span>
        </p>
      </div>
    );

  if (variant === "chips")
    return (
      <ul className="pk-chip-items pk-gift-chips">
        {gifts.map((g, i) => (
          <SwipeRow key={g.id} {...row(g)} leading={check(g)}>
            <Avatar name={g.for_whom} index={i} className="size-8 shrink-0 text-xs" />
            <span className="min-w-0 flex-1 text-sm leading-tight break-words">
              <span className="block font-bold">{g.for_whom}</span>
              <span className={cn("block text-xs", gift(g))}>
                {g.gift}
                {g.budget !== null && ` · ${money(g)}`}
              </span>
            </span>
          </SwipeRow>
        ))}
      </ul>
    );

  return (
    <ul className="pk-gift-grid pk-gift-cards">
      {gifts.map((g, i) => (
        <SwipeRow key={g.id} {...row(g)} className="pk-gcard" leading={check(g)}>
          <Avatar name={g.for_whom} index={i} className="size-10 shrink-0 text-xs" />
          <span className="min-w-0 flex-1">
            <span className="block font-display font-extrabold break-words">{g.for_whom}</span>
            <span className="mt-1 flex flex-wrap gap-1.5">
              {g.gift
                .split(/,\s*/)
                .filter(Boolean)
                .map((part, n) => (
                  <span key={n} className={cn("rounded-full bg-surface-2 px-2.5 py-0.5 text-xs break-words", gift(g))}>
                    {part}
                  </span>
                ))}
            </span>
            {g.budget !== null && <span className="mt-1 block text-sm font-semibold tabular-nums">{money(g)}</span>}
          </span>
        </SwipeRow>
      ))}
    </ul>
  );
}
