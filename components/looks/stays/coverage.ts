import { addDays, tripNights } from "../../../lib/calc";

export type TripDay = { date: string; kind: "covered" | "gap" | "end" };

/**
 * Each day of the trip: is that night covered by a stay, still open, or the last day (no night to sleep)? A stay covers
 * its check-in night up to, not including, its check-out day. Empty when the trip has no dates.
 */
export function tripDays(
  start: string | null,
  end: string | null,
  stays: { check_in: string | null; check_out: string | null }[],
): TripDay[] {
  const nights = tripNights(start, end);
  if (!start || nights === null || nights < 1) return [];
  return Array.from({ length: nights + 1 }, (_, i) => {
    const date = addDays(start, i);
    if (i === nights) return { date, kind: "end" as const };
    const covered = stays.some((s) => !!s.check_in && !!s.check_out && s.check_in <= date && date < s.check_out);
    return { date, kind: covered ? ("covered" as const) : ("gap" as const) };
  });
}
