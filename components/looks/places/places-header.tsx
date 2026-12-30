"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useLook } from "@/components/look";
import { BannerHeader } from "@/components/looks/places/banner-header";
import { Segmented } from "@/components/ui/segmented";
import type { Idea } from "@/lib/drafts";

const TitleHeader = dynamic(() => import("@/components/looks/places/title-header").then((m) => m.TitleHeader));

/** The tabs' classes in the other header looks: [group, each tab]. */
const TABS: Record<string, [string, string?]> = {
  text: ["pl-status-tabs", "text-base"],
  pill: ["p-[3px]", "px-[18px]"],
  sticky: [""],
  centered: ["flex w-[min(360px,100%)]"],
};

export type PlacesTab = "board" | "discover";

/** The Places title row and the Board / Discover tabs, in the account's header look. No tabs without `discover`. */
export function PlacesHeader({
  ideas,
  action,
  tab,
  onTab,
  discover,
}: {
  ideas: Idea[];
  action: ReactNode;
  tab: PlacesTab;
  onTab: (t: PlacesTab) => void;
  /** False hides the tabs: a viewer, or Discover switched off. */
  discover: boolean;
}) {
  const look = useLook("places").header ?? "current";
  const banner = look === "banner";
  const tabs = discover && (
    <Segmented<PlacesTab>
      label="Places section"
      value={tab}
      onChange={onTab}
      options={[
        { value: "board", label: "Board" },
        { value: "discover", label: "Discover" },
      ]}
      className={banner ? "flex w-full bg-surface p-[5px] shadow-float lg:w-auto" : (TABS[look]?.[0] ?? "flex w-full")}
      itemClassName={banner ? "lg:min-w-[120px]" : TABS[look]?.[1]}
    />
  );
  const count = (d: string) => ideas.filter((i) => i.decision === d).length;

  if (banner)
    return (
      <BannerHeader summary={`${count("draft")} drafts · ${count("confirmed")} confirmed · ${count("dropped")} dropped`} action={action} tabs={tabs} />
    );
  if (look in TABS)
    return <TitleHeader look={look} summary={`${count("draft")} drafts · ${count("confirmed")} confirmed · ${count("dropped")} dropped`} action={action} tabs={tabs} />;
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Places</h1>
        {action}
      </div>
      {tabs}
    </>
  );
}
