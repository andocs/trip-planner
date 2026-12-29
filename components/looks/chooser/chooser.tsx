"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { Suspense, useCallback, useState, type ReactNode } from "react";
import { LookOverride } from "@/components/look";
import { PreviewContext } from "@/components/looks/preview-context";
import { useCanEdit } from "@/components/trip-gate";
import { Card, CardTitle } from "@/components/ui/card";
import { CURRENT, isBuilt, parseLook, resolveLook, withPick, type SavedLook } from "@/lib/looks";
import { BUILT } from "@/lib/looks-built";
import { LOOK_CATALOG } from "@/lib/looks-catalog";
import { LOOK_PARTS } from "@/lib/looks-parts";
import { useTripHref } from "@/lib/open-trip";
import { useSaveLook, useSavedLook } from "@/lib/queries/look";
import { useUser } from "@/lib/queries/trip";
import { useClientValue } from "@/lib/use-client-value";
import { Carousel } from "./carousel";
import { usePreviewData, type PreviewData } from "./preview-data";
import type { PreviewPage } from "./registry";

const PAGES: PreviewPage[] = ["home", "itinerary", "places", "stays", "flights", "spend", "pack", "settings"];
const STYLE_PARTS = ["round", "pills", "frame"] as const;
const EDITOR_ONLY = ["tripform", "budgetcats"];

const optionsOf = (page: PreviewPage, part: string) => (LOOK_PARTS[page] as Record<string, readonly string[]>)[part];
const builtParts = (page: PreviewPage) => Object.keys(LOOK_PARTS[page]).filter((part) => BUILT[`${page}.${part}`]?.length);
const nameOf = (page: string, part: string, id: string) =>
  LOOK_CATALOG[page].parts[part].options.find(([o]) => o === id)?.[1] ?? id;

const CHIP =
  "min-h-11 rounded-[calc(12px*var(--rs,1))] bg-soft px-3.5 font-semibold aria-pressed:bg-ink aria-pressed:text-surface disabled:cursor-default disabled:opacity-50";

function Chips({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-bold">{label}</h3>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {children}
      </div>
    </div>
  );
}

/** The Settings card where an account picks how each part of each page looks. */
export function LookChooser() {
  const userId = useUser().data?.id;
  return userId ? <Chooser userId={userId} /> : null;
}

function Chooser({ userId }: { userId: string }) {
  const query = useSavedLook(userId);
  const save = useSaveLook(userId);
  const tripHref = useTripHref();
  const canEdit = useCanEdit();
  const [page, setPage] = useState<PreviewPage>("home");
  const [picked, setPicked] = useState("");
  const data = usePreviewData(page);

  const ready = query.data !== undefined; // never save over a look that has not been read
  const saved: SavedLook = query.data ?? {};
  const changes = Object.values(saved).reduce((n, picks) => n + Object.keys(picks).length, 0);
  const style = resolveLook(saved, "style");

  // View-only guests never see the trip form or the budget categories, so they are not offered their looks.
  const parts = builtParts(page).filter((k) => canEdit || page !== "settings" || !EDITOR_ONLY.includes(k));
  const part = parts.includes(picked) ? picked : parts[0];
  const title = LOOK_CATALOG[page].title;
  const selected = (resolveLook(saved, page) as Record<string, string>)[part];
  const options = optionsOf(page, part)
    .filter((id) => isBuilt(page, part, id))
    .map((id) => ({ id, name: nameOf(page, part, id), isDefault: id === optionsOf(page, part)[0] }));

  const pick = (p: PreviewPage | "style", k: string, id: string) => save.mutate(withPick(saved, p, k as never, id));

  const asToday = () => {
    const today: SavedLook = { style: saved.style ?? {} };
    for (const p of PAGES) today[p] = Object.fromEntries(builtParts(p).map((k) => [k, CURRENT]));
    save.mutate(parseLook(today));
  };

  return (
    <Card className="min-w-0 space-y-4">
      <div className="space-y-1">
        <CardTitle>Your look</CardTitle>
        <p className="text-sm text-muted">
          {ready && (changes ? `${changes} ${changes === 1 ? "change" : "changes"} from the default look. ` : "You're on the default look. ")}
          Saved to your account, so it follows you to other devices. Theme stays per device.
        </p>
      </div>

      <Chips label="Page">
        {PAGES.map((p) => {
          const n = Object.keys(saved[p] ?? {}).length;
          return (
            <button key={p} type="button" className={CHIP} aria-pressed={p === page} onClick={() => setPage(p)}>
              {LOOK_CATALOG[p].title}
              {n > 0 && ` · ${n}`}
            </button>
          );
        })}
      </Chips>

      <Chips label="Part">
        {parts.map((k) => (
          <button key={k} type="button" className={CHIP} aria-pressed={k === part} onClick={() => setPicked(k)}>
            {LOOK_CATALOG[page].parts[k].label}
          </button>
        ))}
      </Chips>

      {ready && (
        <Carousel
          key={`${page}.${part}`}
          label={LOOK_CATALOG[page].parts[part].label}
          options={options}
          selected={selected}
          disabled={save.isPending}
          onUse={(id) => pick(page, part, id)}
          render={(id) => <Preview data={data} page={page} part={part} id={id} />}
        />
      )}

      <Link href={tripHref(page === "home" ? "/" : `/${page}`)} className="flex min-h-11 items-center font-semibold underline">
        Open the {title} page
      </Link>

      {STYLE_PARTS.map((k) => (
        <Chips key={k} label={LOOK_CATALOG.style.parts[k].label}>
          {LOOK_PARTS.style[k].map((id) => (
            <button
              key={id}
              type="button"
              className={CHIP}
              aria-pressed={style[k] === id}
              disabled={!ready}
              onClick={() => pick("style", k, id)}
            >
              {nameOf("style", k, id)}
            </button>
          ))}
        </Chips>
      ))}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={CHIP} disabled={!ready || !changes} onClick={() => save.mutate({})}>
          Back to the default look
        </button>
        <button type="button" className={CHIP} disabled={!ready} onClick={asToday}>
          Set every part to how it looks today
        </button>
      </div>

      {(save.isError || query.isError) && (
        <p role="alert" className="font-bold text-danger">
          {save.isError ? "Couldn't save your look." : "Couldn't load your look."} Check your connection and try again.
        </p>
      )}
    </Card>
  );
}

/** One part drawn with one option: nothing in it is clickable, read aloud or saved. */
function Preview({ data, page, part, id }: { data: PreviewData | "error" | null; page: PreviewPage; part: string; id: string }) {
  const message = (text: string) => <p className="grid h-24 place-items-center text-sm text-muted">{text}</p>;
  if (data === "error") return message("Couldn't load the preview.");
  if (!data) return message("Loading…");
  const Part = data.previews[part];
  if (!Part) return message("No preview for this part yet.");
  return (
    <QueryClientProvider client={data.client}>
      <PreviewContext value={true}>
        <FitToSlide>
          <LookOverride page={page} part={part} id={id}>
            <Suspense fallback={message("Loading…")}>
              <Part />
            </Suspense>
          </LookOverride>
        </FitToSlide>
      </PreviewContext>
    </QueryClientProvider>
  );
}

/**
 * The width of a page's content: on a phone, and on a desktop (where the `lg:` layouts apply). A narrower slide scales
 * the preview down, so text wraps and columns sit as they do on the page.
 */
const PAGE_WIDTH = { phone: 358, desktop: 760 };

function FitToSlide({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(0);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const desktop = useClientValue(() => window.matchMedia("(min-width: 1024px)").matches, false);
  const page = desktop ? PAGE_WIDTH.desktop : PAGE_WIDTH.phone;
  const small = width > 0 && width < page;
  return (
    <div ref={measure} inert aria-hidden className="min-w-0">
      <div style={small ? { width: page, zoom: width / page } : undefined}>{children}</div>
    </div>
  );
}
