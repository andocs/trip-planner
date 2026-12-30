"use client";

import { Board, type BoardCard } from "@/components/arrange/arrange";
import dynamic from "next/dynamic";
import Link from "next/link";
import { use, type ReactNode } from "react";
import { BudgetBlock, RouteMap, StopsCard, TripTitle } from "@/components/home/dashboard";
import { ReadinessCard } from "@/components/home/home-cards";
import { RemindersCard } from "@/components/home/reminders-card";
import { useLook } from "@/components/look";
import { ReadinessGauge } from "@/components/looks/home/gauge";
import type { HeroLook } from "@/components/looks/home/heroes";
import type { MoneyLook } from "@/components/looks/home/money";
import type { ReadyLook } from "@/components/looks/home/readiness-looks";
import type { ReminderLook } from "@/components/looks/home/reminder-looks";
import type { StopLook } from "@/components/looks/home/stop-looks";
import { PostcardHero } from "@/components/looks/home/postcard-hero";
import { ReceiptMoney, ReceiptOwes } from "@/components/looks/home/receipt";
import { StampStops } from "@/components/looks/home/stamps";
import { StickyNotes } from "@/components/looks/home/sticky-notes";
import { PreviewContext } from "@/components/looks/preview-context";
import { TransfersList } from "@/components/spend/settle-up";
import { Card, CardTitle } from "@/components/ui/card";
import type { Budget } from "@/lib/queries/budget";
import { cn } from "@/lib/utils";

/*
 * Home's parts, each drawing the account's look. Shared by the Home screen and the Settings previews.
 */

// The other looks load only when picked (server-rendered too, so nothing flashes).
const HeroVariant = dynamic(() => import("@/components/looks/home/heroes").then((m) => m.HeroVariant));
const MoneyVariant = dynamic(() => import("@/components/looks/home/money").then((m) => m.MoneyVariant));
const ReminderVariant = dynamic(() => import("@/components/looks/home/reminder-looks").then((m) => m.ReminderVariant));
const ReadinessVariant = dynamic(() =>
  import("@/components/looks/home/readiness-looks").then((m) => m.ReadinessVariant),
);
const StopsVariant = dynamic(() => import("@/components/looks/home/stop-looks").then((m) => m.StopsVariant));
const OwesVariant = dynamic(() => import("@/components/looks/home/owes-looks").then((m) => m.OwesVariant));

/** How much of the map the postcard's title and strip cover. */
const POSTCARD_INSETS = {
  desktop: { top: 170, right: 150, bottom: 140, left: 48 },
  phone: { top: 180, right: 24, bottom: 150, left: 24 },
};

export function HomeHero({ travelers, chrome }: { travelers: Budget["travelers"]; chrome?: ReactNode }) {
  const look = useLook("home");
  if (look.hero === "postcard")
    return (
      <PostcardHero
        travelers={travelers}
        chrome={chrome}
        map={<RouteMap bottomInset={150} insets={POSTCARD_INSETS} />}
      />
    );
  if (look.hero !== "current")
    return (
      <HeroVariant
        look={look.hero as HeroLook}
        travelers={travelers}
        chrome={chrome}
      />
    );
  return (
    <section
      aria-label="Route"
      className="relative -mx-4 -mt-4 h-[220px] overflow-hidden bg-[var(--sea)] lg:mx-0 lg:mt-0 lg:h-[420px] lg:rounded-3xl"
    >
      <RouteMap bottomInset={150} />
      {chrome}
      <div className="lk-title-card absolute inset-x-5 bottom-14 z-10 hidden rounded-[calc(20px*var(--rs,1))] bg-surface p-4 shadow-float lg:block dark:ring-1 dark:ring-border">
        <TripTitle travelers={travelers} />
      </div>
    </section>
  );
}

export function HomeMoney({ budget }: { budget: Budget }) {
  const look = useLook("home");
  if (look.money === "receipt") return <ReceiptMoney budget={budget} />;
  if (look.money !== "current")
    return <MoneyVariant look={look.money as MoneyLook} budget={budget} />;
  if (look.layout !== "current")
    return (
      <Card>
        <BudgetBlock budget={budget} />
      </Card>
    );
  return (
    <div className="lg:rounded-[calc(20px*var(--rs,1))] lg:bg-surface lg:p-4 lg:shadow-card">
      <BudgetBlock budget={budget} />
    </div>
  );
}

export function HomeReminders({ className }: { className?: string }) {
  const look = useLook("home").reminders;
  if (look === "notes") return <StickyNotes className={className} />;
  if (look === "current") return <RemindersCard className={className} />;
  return <ReminderVariant look={look as ReminderLook} className={className} />;
}

export function HomeReadiness({ className }: { className?: string }) {
  const look = useLook("home").ready;
  if (look === "gauge") return <ReadinessGauge className={className} />;
  if (look === "current") return <ReadinessCard className={className} />;
  return <ReadinessVariant look={look as ReadyLook} className={className} />;
}

export function HomeStops({ className }: { className?: string }) {
  const look = useLook("home").stops;
  if (look === "stamps") return <StampStops className={className} />;
  if (look === "current") return <StopsCard className={className} />;
  return <StopsVariant look={look as StopLook} className={className} />;
}

export function HomeOwes({ budget }: { budget: Budget }) {
  const look = useLook("home");
  const preview = use(PreviewContext);
  // A preview stays small: only the first few transfers.
  const settlement = preview
    ? { ...budget.settlement, transfers: budget.settlement.transfers.slice(0, 3) }
    : budget.settlement;
  if (look.owes === "receipt") return <ReceiptOwes settlement={settlement} />;
  // "settle" is not built: it has a "Mark as settled" button and the app records no settlements.
  if (look.owes === "balance" || look.owes === "chip" || look.owes === "pass")
    return <OwesVariant look={look.owes} settlement={settlement} />;
  return (
    <Card>
      <div className="flex items-center justify-between">
        <CardTitle>Who owes whom</CardTitle>
        <Link href="/spend" className="inline-flex min-h-11 items-center text-sm font-bold text-teal">
          Details
        </Link>
      </div>
      <div className="mt-2">
        <TransfersList settlement={settlement} />
      </div>
    </Card>
  );
}

type Tab = "trip" | "money" | "prep";

/**
 * How Home arranges its parts: the two-up layout or today's two columns. A part that isn't passed leaves no space.
 * `nextUp`, `reminders` and `stops` are functions because today's layout puts the class on the card itself (the phone
 * sheet styles its direct `section` children).
 */
export function HomeLayout({
  only,
  hero,
  title,
  banner,
  money,
  segmented,
  nextUp,
  reminders,
  stops,
  owes,
  readiness,
  planned,
  donut,
  quickAdd,
}: {
  /** The class that hides a part on phones unless its tab is open. */
  only: (t: Tab) => string | undefined;
  hero: ReactNode;
  /** The phone's trip title, for a hero that doesn't draw its own. */
  title: ReactNode;
  banner?: ReactNode;
  money: ReactNode;
  segmented?: ReactNode;
  nextUp?: (className?: string) => ReactNode;
  reminders?: (className?: string) => ReactNode;
  stops?: (className?: string) => ReactNode;
  owes?: ReactNode;
  readiness?: ReactNode;
  planned?: ReactNode;
  donut?: ReactNode;
  quickAdd?: ReactNode;
}) {
  const look = useLook("home");
  // Every hero but today's draws its own trip title.
  const ownTitle = look.hero !== "current";

  // The movable cards, in the phone's reading order, with the desktop column each starts in.
  const card = (id: string, label: string, zone: 0 | 1 | 2 | 3, node: ReactNode, tab: Tab): BoardCard[] =>
    node ? [{ id, label, zone, node, phoneHidden: !!only(tab) }] : [];
  const arrangeable = (page: ReactNode) => (
    <Board
      name="home"
      cards={[
        // Money sits above the tabs, so it shows on each of them.
        ...(money ? [{ id: "money", label: "Budget", zone: 1 as const, node: money }] : []),
        ...card("next", "Next up", 0, nextUp?.(), "trip"),
        ...card("reminders", "Reminders", 2, reminders?.(), "prep"),
        ...card("stops", "Stops", 3, stops?.(), "trip"),
        ...card("owes", "Who owes whom", 2, owes, "money"),
        ...card("ready", "Getting ready", 1, readiness, "prep"),
        ...card("planned", "Planned vs spent", 1, planned, "money"),
        ...card("donut", "Where the money went", 2, donut, "money"),
      ]}
      top={
        <>
          {hero}
          {!ownTitle && <div className="lg:hidden">{title}</div>}
          {banner}
          {segmented}
        </>
      }
      bottom={quickAdd}
    >
      {page}
    </Board>
  );

  if (look.layout === "twoup") {
    // Written in the phone's reading order; `lg:order-*` places the pairs on desktop.
    return arrangeable(
      <div className="lk-twoup flex flex-col gap-3.5 lg:grid lg:grid-cols-2 lg:gap-4">
        <div className="min-w-0 lg:order-1 lg:col-span-2">{hero}</div>
        {!ownTitle && <div className="lg:hidden">{title}</div>}
        <div className="empty:hidden lg:order-2 lg:col-span-2">{banner}</div>
        <div className="lk-money min-w-0 lg:order-4 lg:self-start">{money}</div>
        {segmented}
        <div className={cn("min-w-0 empty:hidden lg:order-3 lg:col-span-2", only("trip"))}>{nextUp?.()}</div>
        <div className={cn("lk-reminders min-w-0 empty:hidden lg:order-5 [&>section]:h-full", only("prep"))}>
          {reminders?.()}
        </div>
        <div className={cn("min-w-0 empty:hidden lg:order-10 lg:col-span-2", only("trip"))}>{stops?.()}</div>
        <div className={cn("min-w-0 empty:hidden lg:order-9 lg:self-start", only("money"))}>{owes}</div>
        <div className={cn("min-w-0 empty:hidden lg:order-8 [&>section]:h-full", only("prep"))}>{readiness}</div>
        <div className={cn("min-w-0 empty:hidden lg:order-6 [&>section]:h-full", only("money"))}>{planned}</div>
        <div className={cn("min-w-0 empty:hidden lg:order-7 [&>section]:h-full", only("money"))}>{donut}</div>
        {quickAdd}
      </div>,
    );
  }

  if (look.layout !== "current") {
    // Three-up, Right Rail, Four-up, Overlap: the phone's reading order; app/looks/home.css places them on desktop.
    return arrangeable(
      <div className={`lk-grid lk-${look.layout} flex flex-col gap-3.5 lg:grid lg:gap-4`}>
        <div className="lk-s-hero min-w-0">{hero}</div>
        {!ownTitle && <div className="lg:hidden">{title}</div>}
        <div className="lk-s-banner empty:hidden">{banner}</div>
        <div className="lk-money min-w-0">{money}</div>
        {segmented}
        <div className={cn("lk-s-next empty:hidden", only("trip"))}>{nextUp?.()}</div>
        <div className={cn("lk-s-reminders empty:hidden", only("prep"))}>{reminders?.()}</div>
        <div className={cn("lk-s-stops empty:hidden", only("trip"))}>{stops?.()}</div>
        <div className={cn("lk-s-owes empty:hidden", only("money"))}>{owes}</div>
        <div className={cn("lk-s-ready empty:hidden", only("prep"))}>{readiness}</div>
        <div className={cn("lk-s-planned empty:hidden", only("money"))}>{planned}</div>
        <div className={cn("lk-s-donut empty:hidden", only("money"))}>{donut}</div>
        {quickAdd}
      </div>,
    );
  }

  return arrangeable(
    <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-4">
      {/*
        Desktop: two independent columns (map and charts on the left, numbers and lists on the right), so a tall column
        never leaves a hole under a short card. Phone: the two wrappers dissolve (`contents`) and every piece is
        placed by `order`, so the sheet still sits over the map: map, numbers, charts, readiness, who owes whom.
      */}
      <div className="contents lg:col-span-8 lg:block lg:space-y-4">
        <div className="order-1 min-w-0">{hero}</div>
        <div className={cn("order-3 min-w-0 empty:hidden", only("money"))}>{planned}</div>
        <div className={cn("order-4 min-w-0 empty:hidden", only("money"))}>{donut}</div>
        <div className={cn("order-6 min-w-0 empty:hidden", only("money"))}>{owes}</div>
      </div>

      <div className="contents lg:col-span-4 lg:block lg:space-y-4">
        {/* Phone: the sheet over the map (a postcard has its own strip there, so nothing overlaps it). Desktop: the top of the right column. */}
        <div
          className={cn(
            "relative z-10 order-2 space-y-3.5 lg:space-y-4",
            !ownTitle &&
              "-mx-4 -mt-[2.625rem] rounded-t-[calc(28px*var(--rs,1))] bg-surface px-4 pt-5 pb-6 shadow-[var(--shadow-sheet)] lg:mx-0 lg:mt-0 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none [&>section]:bg-surface-2 [&>section]:shadow-none lg:[&>section]:bg-surface lg:[&>section]:shadow-card",
          )}
        >
          {!ownTitle && <div className="lg:hidden">{title}</div>}
          {banner}
          {money}
          {segmented}
          {nextUp?.(only("trip"))}
          {reminders?.(only("prep"))}
          {stops?.(only("trip"))}
        </div>
        <div className={cn("order-5 min-w-0 empty:hidden", only("prep"))}>{readiness}</div>
      </div>
      {quickAdd}
    </div>,
  );
}
