"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useCanEdit } from "@/components/trip-gate";
import type { IdeaKind } from "@/lib/drafts";

const AddPlace = dynamic(() => import("./add-place").then((m) => m.AddPlace), { ssr: false });

const EVENT = "trip:add-idea";

/** The type an add button starts on: the Places type filter (?cat=) when one is picked, otherwise a stay. */
export const addKindFor = (cat: string | null): IdeaKind => (cat === "food" || cat === "sight" ? cat : "stay");

/** Open the add sheet ("One place | Paste a list") from anywhere (a button, the Board, a keyboard shortcut). */
export function openAddIdea(opts: { paste?: boolean; kind?: IdeaKind } = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: opts }));
}

const typing = (el: EventTarget | null) => {
  const e = el as HTMLElement | null;
  return !!e && (e.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.tagName));
};

/**
 * Scratch-first capture, reachable from every screen for people who can edit:
 * the `N` shortcut on desktop and the openAddIdea() event. Each screen has its own add button (a title-row button on desktop,
 * the floating + on phones); there is no global floating button.
 */
export function CaptureHost() {
  const canEdit = useCanEdit();
  const [state, setState] = useState<{ open: boolean; paste: boolean; kind: IdeaKind; n: number }>({ open: false, paste: false, kind: "stay", n: 0 });

  useEffect(() => {
    if (!canEdit) return;
    const open = (paste = false, kind: IdeaKind = "stay") => setState((s) => ({ open: true, paste, kind, n: s.n + 1 }));
    const onEvent = (e: Event) => {
      const d = (e as CustomEvent<{ paste?: boolean; kind?: IdeaKind }>).detail;
      open(!!d?.paste, d?.kind);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "n" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
      if (typing(e.target) || document.querySelector("[role=dialog]")) return;
      e.preventDefault();
      open();
    };
    window.addEventListener(EVENT, onEvent);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT, onEvent);
      window.removeEventListener("keydown", onKey);
    };
  }, [canEdit]);

  if (!canEdit) return null;

  return (
    <>
      {state.open && <AddPlace key={state.n} startPaste={state.paste} startKind={state.kind} onClose={() => setState((s) => ({ ...s, open: false }))} />}
    </>
  );
}
