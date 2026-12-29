/** Which category colour a stop takes, from its type label ("Food", "Rest & Stay", "Transport", ...). */
export function stopCategory(label: string): "food" | "stay" | "transport" | "sight" {
  const s = label.toLowerCase();
  if (/food|drink/.test(s)) return "food";
  if (/rest|stay/.test(s)) return "stay";
  if (/transport/.test(s)) return "transport";
  return "sight";
}
