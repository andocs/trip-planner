export type TransferKind = "bus" | "train" | "ferry" | "car" | "other";

/** Which icon and label a transfer ticket gets, read from its free text. Only a visual cue: the text is always shown. */
export function transferKind(route: string, provider: string | null): TransferKind {
  const text = `${route} ${provider ?? ""}`.toLowerCase();
  if (/\b(bus|shuttle)\b/.test(text)) return "bus";
  if (/\b(train|rail|metro|mrt)\b/.test(text)) return "train";
  if (/\b(ferry|boat)\b/.test(text)) return "ferry";
  if (/\b(car|taxi|cab|grab|limo|limousine|van)\b/.test(text)) return "car";
  return "other";
}
