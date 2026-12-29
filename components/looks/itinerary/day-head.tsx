import { Board } from "@/components/ui/flap-digits";
import { formatDay } from "@/lib/format";
import { LONG_DAY_MINUTES } from "@/lib/itinerary";

/** Which category colour each day takes in turn (Day Colours). */
const DAY_COLOURS = ["transport", "stay", "sight", "food", "flight"];

/** The day divider's label in the Calendar Chip, Flap Tile, Meter Pill, Plain Label and Day Colours looks. */
export function DayHead({ look, day, date, minutes, hours }: { look: string; day: number; date: string | null; minutes: number; hours: string }) {
  const full = date ? formatDay(date) : "";

  if (look === "calendar")
    return (
      <span className="inline-flex items-center gap-3">
        <span className="flex w-[50px] flex-col items-center overflow-hidden rounded-[calc(12px*var(--rs,1))] bg-surface shadow-card">
          <small className="w-full bg-accent py-[3px] text-center font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--accent-ink)] uppercase">
            {date ? formatDay(date, "MMM") : "Day"}
          </small>
          <b className="font-display text-[22px] leading-tight font-extrabold">{date ? formatDay(date, "d") : day}</b>
        </span>
        <span className="flex flex-col">
          <b className="font-display text-[17px] font-extrabold">Day {day}</b>
          <small className="text-[12.5px] text-fg-muted">{date ? `${formatDay(date, "EEE")} · ${hours}` : hours}</small>
        </span>
      </span>
    );

  if (look === "flap")
    return (
      <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-[calc(14px*var(--rs,1))] bg-board px-3.5 py-1.5 text-white">
        <small className="font-mono text-[10px] font-bold tracking-[0.14em] text-white/60">DAY</small>
        <Board value={day} size="sm" />
        {full && <span className="text-[13px] text-white/85">{full}</span>}
        <b className="font-mono text-xs font-extrabold text-board-digit">{hours}</b>
      </span>
    );

  if (look === "meter")
    return (
      <span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full bg-surface-2 px-4 py-2">
        <b className="font-display text-sm font-extrabold">Day {day}</b>
        {full && <span className="text-[12.5px] text-fg-muted">{full}</span>}
        <span aria-hidden className="block h-2 w-[84px] overflow-hidden rounded-full bg-line-strong">
          <span className="it-meter block h-full" style={{ width: `${Math.min(100, (minutes / LONG_DAY_MINUTES) * 100)}%` }} />
        </span>
        <b className="font-mono text-xs font-bold">{hours}</b>
      </span>
    );

  if (look === "label")
    return (
      <span className="px-1 text-center font-mono text-xs font-semibold tracking-[0.12em] text-fg-muted">
        <b className="text-fg">DAY {day}</b>
        {full && <span className="uppercase"> · {full}</span>} · <span className="text-teal">{hours}</span>
      </span>
    );

  return (
    <span data-lcat={DAY_COLOURS[(day - 1) % DAY_COLOURS.length]} className="it-day-colour inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full px-[18px] py-2">
      <b className="font-display text-sm font-extrabold">Day {day}</b>
      {full && <span className="text-[12.5px]">{full}</span>}
      <b className="font-mono text-xs font-bold">{hours}</b>
    </span>
  );
}
