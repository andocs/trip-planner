import type { Metadata } from "next";
import { Suspense } from "react";
import { StaysTitle } from "@/components/looks/stays/title";
import { Stays } from "@/components/plan/stays";
import { PageSkeleton } from "@/components/trip-gate";
import { ViewOnlyBanner } from "@/components/view-only-banner";

export const metadata: Metadata = { title: "Stays" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ViewOnlyBanner />
      <div className="lk-stays-page space-y-4">
        <StaysTitle />
        <Stays />
      </div>
    </Suspense>
  );
}
