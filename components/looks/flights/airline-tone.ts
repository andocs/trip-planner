/** "Airline Colour" pass: a stable tone (0 to 4) per airline, so two flights of one airline always match. */
export function airlineTone(airline: string | null, flightNo: string | null): number {
  const key = (airline?.trim() || flightNo?.trim().slice(0, 2) || "").toLowerCase();
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) % 9973;
  return hash % 5;
}
