"use client";

import { createContext, use, useMemo, type ReactNode } from "react";
import { resolveLook, type LookPage, type PageLook, type SavedLook } from "@/lib/looks";
import { useSavedArrange } from "@/lib/queries/arrange";
import { useSavedLook } from "@/lib/queries/look";
import { styleCss } from "@/lib/looks-style";
import { useUser } from "@/lib/queries/trip";
import { useClientValue } from "@/lib/use-client-value";

const NONE: SavedLook = {};
const LookContext = createContext<SavedLook>(NONE);

/**
 * The account's look, for everything below. Like the trip gate, it uses only the server's answer (`initial`) until the
 * page has mounted, so the first client render matches the server HTML; after that the live query decides.
 */
export function LookProvider({ initial = NONE, children }: { initial?: SavedLook; children: ReactNode }) {
  const user = useUser();
  const live = useSavedLook(user.data?.id);
  // The card order is loaded here too, so it is already there when a page with cards opens.
  useSavedArrange(user.data?.id);
  const mounted = useClientValue(() => true, false);
  const saved = mounted ? (live.data ?? initial) : initial;
  const css = styleCss(resolveLook(saved, "style"));
  return (
    <LookContext value={saved}>
      {css && <style>{css}</style>}
      {children}
    </LookContext>
  );
}

/** For the Settings previews: everything below draws one part with `id`, whatever the account saved. */
export function LookOverride({ page, part, id, children }: { page: LookPage; part: string; id: string; children: ReactNode }) {
  const saved = use(LookContext);
  const value = useMemo(() => ({ ...saved, [page]: { ...saved[page], [part]: id } }), [saved, page, part, id]);
  return <LookContext value={value}>{children}</LookContext>;
}

/** Which option each part of a page draws: `const look = useLook("home"); look.money === "receipt"`. */
export function useLook<P extends LookPage>(page: P): PageLook<P> {
  const saved = use(LookContext);
  return useMemo(() => resolveLook(saved, page), [saved, page]);
}
