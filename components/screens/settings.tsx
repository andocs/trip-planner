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
          className="lg:col-span-2"
          cards={[
            { id: "theme", label: "Theme", zone: 1, node: <Appearance /> },
            { id: "look", label: "Your look", zone: 1, node: <LookChooser /> },
            { id: "account", label: "Account", zone: 2, node: <AccountSection /> },
          ]}
        >
          <div className="min-w-0 space-y-4">
            <Appearance />
            <LookChooser />
          </div>
          <AccountSection />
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
  // Beside the side menu the cards are one column; otherwise two on a desktop.
  const column = (zone: 1 | 2): 0 | 1 | 2 => (side ? 0 : zone);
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
          className="lg:col-span-2"
          cards={[
            { id: "trip", label: "Trip", zone: column(1), node: <TripForm /> },
            { id: "destinations", label: "Destinations", zone: column(2), node: <DestinationsSection /> },
            { id: "categories", label: "Budget categories", zone: column(2), node: <CategoriesSection /> },
          ]}
        >
          <div className="min-w-0 space-y-4">
            <TripForm />
          </div>
          <div className="space-y-4">
            <DestinationsSection />
            <CategoriesSection />
          </div>
        </Board>
      </Panel>
      <Panel id="people" side={side} active={scroll || tab === "people"}>
        <Board
          name="settings-people"
          active={tab === "people"}
          className="lg:col-span-2"
          cards={[
            { id: "travelers", label: "Travelers", zone: column(1), node: <TravelersSection /> },
            ...(owner ? [{ id: "invite", label: "Invite link", zone: column(2), node: <InviteSection /> }] : []),
            ...(owner ? [{ id: "share", label: "View-only link", zone: column(2), node: <ShareSection /> }] : []),
          ]}
        >
          <div className="min-w-0 space-y-4">
            <TravelersSection />
          </div>
          <div className="space-y-4">
            {owner && <InviteSection />}
            {owner && <ShareSection />}
          </div>
        </Board>
      </Panel>
      <Panel id="data" side={side} active={scroll || tab === "data"}>
        <Board
          name="settings-data"
          active={tab === "data"}
          className="lg:col-span-2"
          cards={[
            { id: "tools", label: "Trip tools", zone: column(1), node: <TripTools /> },
            ...(owner ? [{ id: "startover", label: "Start over", zone: column(2), node: <StartOver /> }] : []),
          ]}
        >
          <div className="min-w-0 space-y-4">
            <TripTools />
          </div>
          <div className="space-y-4">{owner && <StartOver />}</div>
        </Board>
      </Panel>
      <Panel id="app" side={side} active={scroll || tab === "app"}>
        <Board
          name="settings-app"
          active={tab === "app"}
          className="lg:col-span-2"
          cards={[
            { id: "theme", label: "Theme", zone: column(1), node: <Appearance /> },
            ...(scroll || tab === "app"
              ? [{ id: "look", label: "Your look", zone: column(1), node: <LookChooser /> }]
              : []),
            { id: "account", label: "Account", zone: column(2), node: <AccountSection /> },
            ...(admin ? [{ id: "google", label: "Google features", zone: column(2), node: <GoogleFeatures /> }] : []),
          ]}
        >
          <div className="min-w-0 space-y-4">
            <Appearance />
            {/* Mounted only while its tab is open: the other panels stay mounted, just hidden. */}
            {(scroll || tab === "app") && <LookChooser />}
          </div>
          <div className="space-y-4">
            <AccountSection />
            {admin && <GoogleFeatures />}
          </div>
        </Board>
      </Panel>
    </div>
  );
}
