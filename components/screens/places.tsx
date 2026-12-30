"use client";

import { useSearchParams } from "next/navigation";
import { Board } from "@/components/board/board";
import { addKindFor, openAddIdea } from "@/components/board/capture-host";
import { Discover } from "@/components/discover/discover";
import { PlacesHeader, type PlacesTab } from "@/components/looks/places/places-header";
import { useCanEdit } from "@/components/trip-gate";
import { PageAdd } from "@/components/ui/page-add";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { useAppSettings } from "@/lib/queries/app-settings";
import { useIdeas } from "@/lib/queries/ideas";
import { setSearchParam, setTabParam } from "@/lib/tab-param";

/**
 * One place for every hotel, food spot and sight. The Board filters by category (Stays, Food, Sights) with
 * `?cat=`; Discover (Google search) is only for the owner, because it spends their Google allowance,
 * and only while the admin has it switched on (Settings > App).
 */
function Places() {
  const params = useSearchParams();
  const canEdit = useCanEdit();
  // The API and the database refuse Discover to anyone else too.
  const discover = useAppSettings().discover && canEdit;
  const tab: PlacesTab = params.get("tab") === "discover" && discover ? "discover" : "board";
  // With no ideas yet the empty card holds the add buttons, so the title row has none.
  const { ideas } = useIdeas();
  const add = tab === "board" && ideas.length > 0 && <PageAdd label="Add idea" hint="N" onClick={() => openAddIdea({ kind: addKindFor(params.get("cat")) })} />;

  return (
    <div className="space-y-4">
      <PlacesHeader
        ideas={ideas}
        action={add}
        tab={tab}
        discover={discover}
        onTab={(t) => {
          setTabParam(t === "board" ? null : t);
          setSearchParam("idea", null);
        }}
      />
      {tab === "board" ? <Board /> : <Discover />}
    </div>
  );
}

export function PlacesScreen() {
  return (
    <>
      <ViewOnlyBanner />
      <Places />
    </>
  );
}
