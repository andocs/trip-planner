"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CategoriesSection } from "@/components/settings/categories-section";
import { DestinationsSection } from "@/components/settings/destinations-section";
import { InviteSection } from "@/components/settings/invite-section";
import { ShareSection } from "@/components/settings/share-section";
import { StartOver, TripTools } from "@/components/settings/trip-tools";
import { TravelersSection } from "@/components/settings/travelers-section";
import { TripForm } from "@/components/settings/trip-form";
import { useTheme, type ThemePref } from "@/components/theme";
import { AccountSection } from "@/components/settings/account-section";
import { useCanEdit, useRole } from "@/components/trip-gate";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { setTabParam } from "@/lib/tab-param";
import { cn } from "@/lib/utils";

function Appearance() {
  const [pref, setPref] = useTheme();
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <CardTitle>Theme</CardTitle>
      <Segmented<ThemePref>
        label="Theme"
        value={pref}
        onChange={setPref}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Night" },
          { value: "system", label: "System" },
        ]}
      />
    </Card>
  );
}

export function SettingsScreen() {
  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="-ml-2 lg:hidden">
          <Link href="/" aria-label="Back to Home">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </header>
      <SettingsBody />
    </div>
  );
}

type Tab = "trip" | "people" | "data" | "app";
const TABS: { value: Tab; label: string }[] = [
  { value: "trip", label: "Trip" },
  { value: "people", label: "People" },
  { value: "data", label: "Data" },
  { value: "app", label: "App" },
];

/** One tab's cards. Every tab stays mounted (only hidden), so an unsaved edit in the Trip form survives a tab change. */
function Panel({ active, children }: { active: boolean; children: ReactNode }) {
  return <div className={cn("gap-4 lg:grid-cols-2 lg:items-start", active ? "grid" : "hidden")}>{children}</div>;
}

function SettingsBody() {
  const params = useSearchParams();
  const canEdit = useCanEdit();
  const owner = useRole() === "owner";
  if (!canEdit) {
    return (
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="lg:col-span-2">
          <ViewOnlyBanner />
        </div>
        <Appearance />
        <AccountSection />
      </div>
    );
  }
  // Four tabs keep each screen short; the tab lives in the address (?tab=people), and Trip is the default.
  const raw = params.get("tab");
  const tab: Tab = raw === "people" || raw === "data" || raw === "app" ? raw : "trip";
  return (
    <div className="space-y-4">
      <Segmented<Tab>
        label="Settings section"
        value={tab}
        onChange={(t) => setTabParam(t === "trip" ? null : t)}
        options={TABS}
        className="flex w-full"
      />
      <Panel active={tab === "trip"}>
        <div className="space-y-4">
          <TripForm />
        </div>
        <div className="space-y-4">
          <DestinationsSection />
          <CategoriesSection />
        </div>
      </Panel>
      <Panel active={tab === "people"}>
        <div className="space-y-4">
          <TravelersSection />
        </div>
        <div className="space-y-4">
          {owner && <InviteSection />}
          {owner && <ShareSection />}
        </div>
      </Panel>
      <Panel active={tab === "data"}>
        <div className="space-y-4">
          <TripTools />
        </div>
        <div className="space-y-4">{owner && <StartOver />}</div>
      </Panel>
      <Panel active={tab === "app"}>
        <div className="space-y-4">
          <Appearance />
        </div>
        <div className="space-y-4">
          <AccountSection />
        </div>
      </Panel>
    </div>
  );
}
