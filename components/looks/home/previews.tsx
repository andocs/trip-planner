"use client";

import type { ComponentType, ReactNode } from "react";
import { TripTitle } from "@/components/home/dashboard";
import {
  HomeHero,
  HomeLayout,
  HomeMoney,
  HomeOwes,
  HomeReadiness,
  HomeReminders,
  HomeStops,
} from "@/components/home/home-parts";
import { useLook } from "@/components/look";
import { useBudget, type Budget } from "@/lib/queries/budget";

/** The budget once it has loaded; nothing before that. */
function WithBudget({ children }: { children: (budget: Budget) => ReactNode }) {
  const budget = useBudget();
  return budget.isPending ? null : children(budget);
}

/** The padding takes up the page margins that, on a phone, the hero and layout pull themselves into. */
function Scaled({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden">
      <div className="px-4 pt-4 lg:p-0">{children}</div>
    </div>
  );
}

function Hero() {
  return (
    <WithBudget>
      {(budget) => (
        <Scaled>
          <HomeHero travelers={budget.travelers} />
          {/* Today's hero has its title under the map on phones; the other heroes draw their own. */}
          <PhoneTitle travelers={budget.travelers} />
        </Scaled>
      )}
    </WithBudget>
  );
}

function PhoneTitle({ travelers }: { travelers: Budget["travelers"] }) {
  const current = useLook("home").hero === "current";
  return !current ? null : (
    <div className="mt-4 lg:hidden">
      <TripTitle travelers={travelers} />
    </div>
  );
}

/** Zoomed further out than the other parts: the arrangement only shows with what sits under the hero. */
function Layout() {
  return (
    <WithBudget>
      {(budget) => (
        <div className="[zoom:0.55]">
        <Scaled>
          <HomeLayout
            only={() => undefined}
            hero={<HomeHero travelers={budget.travelers} />}
            title={<TripTitle travelers={budget.travelers} />}
            money={<HomeMoney budget={budget} />}
            reminders={(className) => <HomeReminders className={className} />}
            owes={<HomeOwes budget={budget} />}
            readiness={<HomeReadiness />}
          />
        </Scaled>
        </div>
      )}
    </WithBudget>
  );
}

function Money() {
  return <WithBudget>{(budget) => <HomeMoney budget={budget} />}</WithBudget>;
}

function Owes() {
  return <WithBudget>{(budget) => <HomeOwes budget={budget} />}</WithBudget>;
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("home"). */
export const previews: Record<string, ComponentType> = {
  hero: Hero,
  layout: Layout,
  money: Money,
  reminders: HomeReminders,
  ready: HomeReadiness,
  stops: HomeStops,
  owes: Owes,
};
