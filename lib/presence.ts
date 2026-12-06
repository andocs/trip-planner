/**
 * "Who is here now": pure rules for the presence row. Realtime gives each connected person as a key (their user id)
 * with a list of what each of their open tabs or phones announced. We announce only a display name: no email, no
 * photo, no screen. Pure: no React, no network.
 */

export type Here = { id: string; name: string };

/** What supabase-js `channel.presenceState()` returns: user id -> one entry per open tab or device. */
export type PresenceState = Record<string, { name?: unknown }[]>;

/** How many avatars are drawn before the rest become "+N". */
export const MAX_AVATARS = 4;

const cleanName = (v: unknown): string => {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 40) : "";
  return s || "Guest";
};

/** The other people who are here: yourself left out, one entry per person (two devices count once), sorted by name. */
export function othersHere(state: PresenceState, myId: string): Here[] {
  const out: Here[] = [];
  for (const [id, metas] of Object.entries(state ?? {})) {
    if (id === myId || !Array.isArray(metas) || metas.length === 0) continue;
    out.push({ id, name: cleanName(metas[0]?.name) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

/** The avatars to draw, and how many more there are. */
export function splitVisible<T>(people: T[], max = MAX_AVATARS): { shown: T[]; extra: number } {
  return people.length <= max ? { shown: people, extra: 0 } : { shown: people.slice(0, max), extra: people.length - max };
}

/** One line for the row and for screen readers: "Ben is here", "Ben and Ana are here", "Ben, Ana and 2 more are here". */
export function hereLabel(people: Here[]): string {
  const names = people.map((p) => p.name);
  if (names.length === 0) return "";
  if (names.length === 1) return `${names[0]} is here`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are here`;
  if (names.length <= 3) return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} are here`;
  return `${names.slice(0, 2).join(", ")} and ${names.length - 2} more are here`;
}
