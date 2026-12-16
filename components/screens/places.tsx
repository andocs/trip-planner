"use client";

import { useSearchParams } from "next/navigation";
import { Board } from "@/components/board/board";
import { addKindFor, openAddIdea } from "@/components/board/capture-host";
import { Discover } from "@/components/discover/discover";
import { useCanEdit } from "@/components/trip-gate";
import { PageAdd } from "@/components/ui/page-add";
import { ViewOnlyBanner } from "@/components/view-only-banner";
import { useIdeas } from "@/lib/queries/ideas";
import { Segmented } from "@/components/ui/segmented";
import { setSearchParam, setTabParam } from "@/lib/tab-param";

type Tab = "board" | "discover";

/**
 * One place for every hotel, food spot and sight. The Board filters by category (Stays, Food, Sights) with
 * `?cat=`; Discover (Google search) is only for the owner, because it spends their Google allowance.
 */
function Places() {
  const params = useSearchParams();
  const canEdit = useCanEdit();
  // The API and the database refuse Discover to anyone else too.
  const tab: Tab = params.get("tab") === "discover" && canEdit ? "discover" : "board";
  // With no ideas yet the empty card holds the add buttons, so the title row has none.
  const { ideas } = useIdeas();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Places</h1>
        {tab === "board" && ideas.length > 0 && <PageAdd label="Add idea" hint="N" onClick={() => openAddIdea({ kind: addKindFor(params.get("cat")) })} />}
      </div>
      {canEdit && (
        <Segmented<Tab>
          label="Places section"
          value={tab}
          onChange={(t) => {
            setTabParam(t === "board" ? null : t);
            setSearchParam("idea", null);
          }}
          options={[
            { value: "board", label: "Board" },
            { value: "discover", label: "Discover" },
          ]}
          className="flex w-full"
        />
      )}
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
