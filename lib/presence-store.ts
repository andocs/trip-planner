"use client";

import { useSyncExternalStore } from "react";
import type { Here } from "./presence";

/** The people who are here now, kept outside React so the rail and the phone chip share one realtime channel. */
let current: Here[] = [];
const listeners = new Set<() => void>();
const NOBODY: Here[] = [];

const sameList = (a: Here[], b: Here[]) => a.length === b.length && a.every((p, i) => p.id === b[i].id && p.name === b[i].name);

export function setHere(next: Here[]) {
  if (sameList(current, next)) return;
  current = next;
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The other people here right now. Always empty on the server and in the first render, so nothing can mismatch. */
export function useOthersHere(): Here[] {
  return useSyncExternalStore(subscribe, () => current, () => NOBODY);
}
