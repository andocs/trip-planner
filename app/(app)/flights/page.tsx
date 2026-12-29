import type { Metadata } from "next";
import { Suspense } from "react";
import { FlightsTitle } from "@/components/looks/flights/title";
import { Flights } from "@/components/plan/flights";
import { PageSkeleton } from "@/components/trip-gate";
import { ViewOnlyBanner } from "@/components/view-only-banner";

export const metadata: Metadata = { title: "Flights" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ViewOnlyBanner />
      <div className="lk-flights-page space-y-4">
        <FlightsTitle />
        <Flights />
      </div>
    </Suspense>
  );
}
