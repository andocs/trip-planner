"use client";

import { ArrangeKebab, ArrangeProvider } from "@/components/arrange/arrange";
import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PhoneTrip } from "@/components/app-shell";
import { NextUp, TripTitle } from "@/components/home/dashboard";
import { PlannedVsSpentCard, SpendDonutCard } from "@/components/home/home-cards";
import {
  HomeHero,
  HomeLayout,
  HomeMoney,
  HomeOwes,
  HomeReadiness,
  HomeReminders,
  HomeStops,
} from "@/components/home/home-parts";
import { QuickAdd } from "@/components/home/quick-add";
import { PageSkeleton, useCanEdit } from "@/components/trip-gate";
import { Segmented } from "@/components/ui/segmented";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { useBudget } from "@/lib/queries/budget";
import { setTabParam } from "@/lib/tab-param";

type Tab = "trip" | "money" | "prep";
const TABS: { value: Tab; label: string }[] = [
  { value: "trip", label: "Trip" },
  { value: "money", label: "Money" },
  { value: "prep", label: "Prep" },
];

/**
 * Home. Phone: a map strip with the sheet of numbers lifted over it. Desktop: a 12-column grid,
 * the map hero beside the budget, then the charts. The numbers are written once and laid out by CSS.
 * Each part draws the account's look (components/home/home-parts.tsx); the two-up layout arranges the same parts
 * differently.
 */
function Home() {
  const budget = useBudget();
  const canEdit = useCanEdit();
  const params = useSearchParams();
  if (budget.isPending) return <PageSkeleton />;

  // Phones show one tab at a time under the budget numbers (the tab is in the address, ?tab=money); from lg up everything
  // shows, as before. Trip: next up and stops. Money: the charts and who owes whom. Prep: reminders and getting ready.
  const raw = params.get("tab");
  const tab: Tab = raw === "money" || raw === "prep" ? raw : "trip";
  const only = (t: Tab) => (tab === t ? undefined : "max-lg:hidden");

  const chrome = (
    <>
      <PhoneTrip className="absolute top-4 right-[7.5rem] left-4 z-10" />
      {/* Desktop: the hero's top right corner; the postcard's stamp makes room for it. */}
      <ArrangeKebab className="absolute top-[22px] right-[4.5rem] z-20 lg:top-8 lg:right-8 lg:size-11" />
      <Link
        href="/settings"
        aria-label="Trip settings"
        className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-surface shadow-float lg:hidden"
      >
        <SlidersHorizontal className="size-5" aria-hidden />
      </Link>
    </>
  );

  return (
    // Desktop: room above the hero for the floating Add button.
    <div className={canEdit ? "lg:pt-7" : undefined}>
      <HomeLayout
        only={only}
        hero={<HomeHero travelers={budget.travelers} chrome={chrome} />}
        title={<TripTitle travelers={budget.travelers} />}
        banner={<ViewOnlyBanner />}
        money={<HomeMoney budget={budget} />}
        segmented={
          <Segmented<Tab>
            label="Home section"
            value={tab}
            onChange={(t) => setTabParam(t === "trip" ? null : t)}
            options={TABS}
            className="flex w-full lg:hidden"
          />
        }
        nextUp={(className) => <NextUp budget={budget} className={className} />}
        reminders={(className) => <HomeReminders className={className} />}
        stops={(className) => <HomeStops className={className} />}
        owes={<HomeOwes budget={budget} />}
        readiness={<HomeReadiness />}
        planned={<PlannedVsSpentCard budget={budget} />}
        donut={<SpendDonutCard budget={budget} />}
        quickAdd={<QuickAdd budget={budget} />}
      />
    </div>
  );
}

export function HomeScreen() {
  return (
    <ArrangeProvider>
      <Home />
    </ArrangeProvider>
  );
}
