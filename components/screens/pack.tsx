"use client";

import { ArrangeProvider } from "@/components/arrange/arrange";
import { useSearchParams } from "next/navigation";
import { PackSectionHeader, TABS, type Tab } from "@/components/looks/pack/section-header";
import { Gifts } from "@/components/pack/gifts";
import { Packing } from "@/components/pack/packing";
import { Reminders } from "@/components/pack/reminders";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { setTabParam } from "@/lib/tab-param";

function Pack() {
  const params = useSearchParams();
  const raw = params.get("tab");
  const tab: Tab = TABS.some((t) => t.value === raw) ? (raw as Tab) : "packing";

  const select = (t: Tab) => setTabParam(t === "packing" ? null : t);

  return (
    <div className="space-y-4">
      <PackSectionHeader value={tab} onChange={select} />
      {tab === "packing" && <Packing />}
      {tab === "gifts" && <Gifts />}
      {tab === "reminders" && <Reminders />}
    </div>
  );
}

export function PackScreen() {
  return (
    <>
      <ViewOnlyBanner />
      <ArrangeProvider>
        <Pack />
      </ArrangeProvider>
    </>
  );
}
