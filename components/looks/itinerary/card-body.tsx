import { Clock, Timer, TriangleAlert } from "lucide-react";
import { formatDuration, minutesOfDay, timeRange } from "@/lib/format";
import type { StopRow } from "@/lib/itinerary-rows";
import { cn } from "@/lib/utils";
import { stopCategory } from "./category";

const DAY = 24 * 60;

/** The content of the Departure Strip, Mini Ticket, Time Bar and Chips stop cards. None of them shows a photo. */
export function CardBody({
  look,
  item,
  type,
  warnings,
  small,
}: {
  look: string;
  item: { at_time: string | null; duration_min: number | null };
  type: string;
  /** Things still to do (e.g. tickets to book). */
  warnings: StopRow[];
  small: boolean;
}) {
  const [from, to] = timeRange(item.at_time, item.duration_min).split(" - ");
  const start = from || "No time";
  const length = formatDuration(item.duration_min);

  let body;
  if (look === "strip")
    body = (
      <div className="it-strip flex flex-wrap items-center gap-x-3 gap-y-1 py-[15px] pr-[60px] pl-5 font-mono text-[15px] font-bold">
        <b>{start}</b>
        {to && (
          <>
            <span aria-hidden className="text-fg-muted">
              →
            </span>
            <b>{to}</b>
          </>
        )}
        {length && <span className="it-cat-chip ml-1.5 rounded-full px-3 py-1 font-sans text-[12.5px]">{length}</span>}
      </div>
    );
  else if (look === "ticket")
    body = (
      <div className="grid grid-cols-[auto_1fr]">
        <div className="it-stub relative flex flex-col justify-center gap-0.5 bg-board px-[22px] py-4 max-sm:px-3.5">
          <small className="font-mono text-[10px] font-bold tracking-[0.14em] text-white/60">DEPARTS</small>
          <b className="font-mono text-[22px] font-extrabold whitespace-nowrap text-board-digit max-sm:text-base">{start}</b>
        </div>
        <div className="flex min-w-0 flex-col justify-center py-3.5 pr-[60px] pl-[22px] max-sm:pl-3.5">
          <small className="it-cat-text font-mono text-[10px] font-bold tracking-[0.14em] uppercase">{type}</small>
          {length && <b className="font-display text-[19px] font-extrabold">{length}</b>}
          {to && <span className="text-[12.5px] text-fg-muted">until {to}</span>}
        </div>
      </div>
    );
  else if (look === "bar") {
    const at = minutesOfDay(item.at_time);
    const left = at === null ? 0 : (at / DAY) * 100;
    const width = Math.min(100 - left, Math.max(2.5, ((item.duration_min ?? 0) / DAY) * 100));
    body = (
      <div className="pt-4 pr-[60px] pb-3.5 pl-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm font-bold">
          <b>{start}</b>
          {length && <span className="it-cat-chip rounded-full px-[11px] py-[3px] font-sans text-xs">{length}</span>}
          {to && <b className="ml-auto">{to}</b>}
        </div>
        <div aria-hidden className="relative h-3 rounded-full bg-surface-2">
          {at !== null && <span className="it-cat-fill absolute inset-y-0 rounded-full" style={{ left: `${left}%`, width: `${width}%` }} />}
        </div>
        <div aria-hidden className="mt-1.5 flex justify-between font-mono text-[10px] font-semibold text-fg-muted">
          {["12a", "6a", "12p", "6p", "12a"].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>
    );
  } else {
    const chip = "inline-flex items-center gap-[7px] rounded-full bg-surface-2 px-[13px] py-[7px] text-[13.5px] font-semibold";
    body = (
      <div className="flex flex-wrap gap-2 py-[15px] pr-[60px] pl-[18px]">
        <span className={chip}>
          <Clock className="size-[15px] text-fg-muted" aria-hidden />
          {start}
        </span>
        {length && (
          <span className={chip}>
            <Timer className="size-[15px] text-fg-muted" aria-hidden />
            {length}
          </span>
        )}
        <span className={chip}>
          <span aria-hidden className="it-cat-fill size-[9px] rounded-full" />
          {type}
        </span>
      </div>
    );
  }

  return (
    <div data-lcat={stopCategory(type)} className="pointer-events-none min-w-0">
      {body}
      {!small &&
        warnings.map((w) => (
          <span key={w.label} className={cn("flex items-center gap-1.5 px-5 pb-3 text-[13px] font-bold text-warn-text", look === "strip" && "pt-2.5")}>
            <TriangleAlert className="size-3.5 shrink-0" strokeWidth={2.6} aria-hidden />
            {w.value}
          </span>
        ))}
    </div>
  );
}
