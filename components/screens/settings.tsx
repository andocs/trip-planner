"use client";

import { ArrangeKebab, ArrangeProvider, Board } from "@/components/arrange/arrange";
import { ArrowLeft } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useLook } from "@/components/look";
import { SectionNav, type SettingsTab as Tab } from "@/components/looks/settings/section-nav";
import { Appearance } from "@/components/settings/appearance";
import { CategoriesSection } from "@/components/settings/categories-section";
import { DestinationsSection } from "@/components/settings/destinations-section";
import { GoogleFeatures } from "@/components/settings/google-features";
import { InviteSection } from "@/components/settings/invite-section";
import { ShareSection } from "@/components/settings/share-section";
import { StartOver, TripTools } from "@/components/settings/trip-tools";
import { TravelersSection } from "@/components/settings/travelers-section";
import { TripForm } from "@/components/settings/trip-form";
import { AccountSection } from "@/components/settings/account-section";
import { useCanEdit, useRole } from "@/components/trip-gate";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { Button } from "@/components/ui/button";
import { useIsAdmin } from "@/lib/queries/trip";
import { setTabParam } from "@/lib/tab-param";
import { cn } from "@/lib/utils";

const LookChooser = dynamic(() => import("@/components/looks/chooser/chooser").then((m) => m.LookChooser), {
  ssr: false,
});

const SLOT = "min-w-0 empty:hidden";

export function SettingsScreen() {
  return (
    <ArrangeProvider>
      <div className="space-y-4">
        <header className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="-ml-2 lg:hidden">
            <Link href="/" aria-label="Back to Home">
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Settings</h1>
          <ArrangeKebab className="ml-auto" />
        </header>
        <SettingsBody />
      </div>
    </ArrangeProvider>
  );
}

/**
 * One tab's cards. Every tab stays mounted (only hidden), so an unsaved edit in the Trip form survives a tab change.
 * Beside the side menu the cards are one column, two on a wide screen.
 */
function Panel({ id, active, side, children }: { id: Tab; active: boolean; side: boolean; children: ReactNode }) {
  return (
    <div
      id={`settings-${id}`}
      className={cn(
        "scroll-mt-20 gap-4",
        side
          ? "min-w-0 grid-cols-[minmax(0,1fr)] lg:col-start-2 lg:row-start-1 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] 2xl:items-start"
          : "lg:grid-cols-2 lg:items-start",
        active ? "grid" : "hidden",
      )}
    >
      {children}
    </div>
  );
}

function SettingsBody() {
  const params = useSearchParams();
  const header = useLook("settings").header;
  const side = header === "side";
  // "Scroll page": every section at once, and the chips jump between them.
  const scroll = header === "scroll";
  const canEdit = useCanEdit();
  const owner = useRole() === "owner";
  const admin = useIsAdmin().data === true;
  if (!canEdit) {
    return (
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="lg:col-span-2">
          <ViewOnlyBanner />
        </div>
        <Board
          name="settings-view"
          cards={[
            { id: "theme", label: "Theme", node: <Appearance /> },
            { id: "look", label: "Your look", node: <LookChooser /> },
            { id: "account", label: "Account", node: <AccountSection /> },
          ]}
        >
          {(slot) => (
            <>
              <div className="flex min-w-0 flex-col gap-4">
                {slot("theme", SLOT)}
                {slot("look", SLOT)}
              </div>
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">{slot("account", SLOT)}</div>
            </>
          )}
        </Board>
      </div>
    );
  }
  // Four tabs keep each screen short; the tab lives in the address (?tab=people), and Trip is the default.
  const raw = params.get("tab");
  const tab: Tab = raw === "people" || raw === "data" || raw === "app" ? raw : "trip";
  const selectTab = (t: Tab) => {
    setTabParam(t === "trip" ? null : t);
    if (!scroll) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`settings-${t}`)?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <div
      className={
        side
          ? "grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-x-6"
          : "space-y-4"
      }
    >
      <SectionNav value={tab} onChange={selectTab} />
      <Panel id="trip" side={side} active={scroll || tab === "trip"}>
        <Board
          name="settings-trip"
          active={tab === "trip"}
          cards={[
            { id: "trip", label: "Trip", node: <TripForm /> },
            { id: "destinations", label: "Destinations", node: <DestinationsSection /> },
            { id: "categories", label: "Budget categories", node: <CategoriesSection /> },
          ]}
        >
          {(slot) => (
            <>
              <div className="flex min-w-0 flex-col gap-4">{slot("trip", SLOT)}</div>
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">
                {slot("destinations", SLOT)}
                {slot("categories", SLOT)}
              </div>
            </>
          )}
        </Board>
      </Panel>
      <Panel id="people" side={side} active={scroll || tab === "people"}>
        <Board
          name="settings-people"
          active={tab === "people"}
          cards={[
            { id: "travelers", label: "Travelers", node: <TravelersSection /> },
            ...(owner ? [{ id: "invite", label: "Invite link", node: <InviteSection /> }] : []),
            ...(owner ? [{ id: "share", label: "View-only link", node: <ShareSection /> }] : []),
          ]}
        >
          {(slot) => (
            <>
              <div className="flex min-w-0 flex-col gap-4">{slot("travelers", SLOT)}</div>
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">
                {slot("invite", SLOT)}
                {slot("share", SLOT)}
              </div>
            </>
          )}
        </Board>
      </Panel>
      <Panel id="data" side={side} active={scroll || tab === "data"}>
        <Board
          name="settings-data"
          active={tab === "data"}
          cards={[
            { id: "tools", label: "Trip tools", node: <TripTools /> },
            ...(owner ? [{ id: "startover", label: "Start over", node: <StartOver /> }] : []),
          ]}
        >
          {(slot) => (
            <>
              <div className="flex min-w-0 flex-col gap-4">{slot("tools", SLOT)}</div>
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">{slot("startover", SLOT)}</div>
            </>
          )}
        </Board>
      </Panel>
      <Panel id="app" side={side} active={scroll || tab === "app"}>
        <Board
          name="settings-app"
          active={tab === "app"}
          cards={[
            { id: "theme", label: "Theme", node: <Appearance /> },
            ...(scroll || tab === "app"
              ? [{ id: "look", label: "Your look", node: <LookChooser /> }]
              : []),
            { id: "account", label: "Account", node: <AccountSection /> },
            ...(admin ? [{ id: "google", label: "Google features", node: <GoogleFeatures /> }] : []),
          ]}
        >
          {(slot) => (
            <>
              <div className="flex min-w-0 flex-col gap-4">
                {slot("theme", SLOT)}
                {slot("look", SLOT)}
              </div>
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">
                {slot("account", SLOT)}
                {slot("google", SLOT)}
              </div>
            </>
          )}
        </Board>
      </Panel>
    </div>
  );
}
