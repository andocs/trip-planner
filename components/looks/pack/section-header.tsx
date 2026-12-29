"use client";

import { ArrangeKebab } from "@/components/arrange/arrange";
import { useLook } from "@/components/look";
import { PackHeader } from "@/components/looks/pack/header";
import { Segmented } from "@/components/ui/segmented";
import dynamic from "next/dynamic";

const HeaderAlt = dynamic(() => import("./header-alt").then((m) => m.HeaderAlt));

export const TABS = [
  { value: "packing", label: "Packing" },
  { value: "gifts", label: "Pasalubong" },
  { value: "reminders", label: "Reminders" },
] as const;
export type Tab = (typeof TABS)[number]["value"];

/** The Pack page's title and section switch, in whichever look is picked. */
export function PackSectionHeader({ value, onChange }: { value: Tab; onChange: (t: Tab) => void }) {
  const look = useLook("pack");
  if (look.header !== "icons" && look.header !== "current")
    return <HeaderAlt variant={look.header} value={value} onChange={onChange} />;
  return look.header === "icons" ? (
    <PackHeader<Tab> value={value} onChange={onChange} />
  ) : (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pack</h1>
        <ArrangeKebab />
      </div>
      <Segmented<Tab> label="Pack section" value={value} onChange={onChange} options={[...TABS]} className="flex w-full" />
    </>
  );
}
