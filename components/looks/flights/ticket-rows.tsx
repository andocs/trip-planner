"use client";

import { Bus, Car, ExternalLink, Route, Ship, TrainFront } from "lucide-react";
import { SwipeRow } from "@/components/ui/swipe-row";
import type { Row } from "@/lib/queries/table";
import { safeHref } from "@/lib/utils";
import { transferKind } from "./transfer-kind";

type Transfer = Row<"transfers">;

export const KINDS = {
  bus: { label: "Bus", Icon: Bus },
  train: { label: "Train", Icon: TrainFront },
  ferry: { label: "Ferry", Icon: Ship },
  car: { label: "Car", Icon: Car },
  other: { label: "Transfer", Icon: Route },
};

/** "Ticket Rows": each transfer as a ticket, mode on the left and the cost on the stub. Edit and swipe work as before. */
export function TicketRows({
  transfers,
  onOpen,
  onDelete,
}: {
  transfers: Transfer[];
  onOpen: (t: Transfer) => void;
  onDelete: (t: Transfer) => void;
}) {
  return (
    <ul className="lk-tickets mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
      {transfers.map((t) => {
        const href = safeHref(t.link);
        const kind = transferKind(t.route, t.provider);
        const { label, Icon } = KINDS[kind];
        return (
          <SwipeRow
            key={t.id}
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
                  className="mx-1 grid size-11 shrink-0 place-items-center self-center rounded-full text-teal hover:bg-surface"
                  aria-label={`Open link for ${t.route} (new tab)`}
                >
                  <ExternalLink className="size-5" aria-hidden />
                </a>
              )
            }
          >
            <span className="flex min-w-0 flex-1 self-stretch">
              <span data-kind={kind} className="lk-ticket-mode flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 px-2 py-3.5">
                <Icon className="size-[22px]" aria-hidden />
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase">{label}</span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3.5 py-3">
                <span className="font-display text-[15px] font-extrabold">{t.route}</span>
                <span className="truncate text-[13px] text-fg-muted">{t.provider || "No notes yet"}</span>
              </span>
              <span className="lk-ticket-stub flex max-w-[38%] shrink-0 items-center bg-board px-3 py-3 text-right font-mono text-[13px] font-bold break-words text-board-digit">
                {t.cost_text || <span className="text-[11px] text-hero-fg">No price</span>}
              </span>
            </span>
          </SwipeRow>
        );
      })}
    </ul>
  );
}
