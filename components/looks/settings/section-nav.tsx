"use client";

import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { SideMenu } from "@/components/looks/settings/side-menu";
import { Segmented } from "@/components/ui/segmented";

export type SettingsTab = "trip" | "people" | "data" | "app";

export const TABS: { value: SettingsTab; label: string }[] = [
  { value: "trip", label: "Trip" },
  { value: "people", label: "People" },
  { value: "data", label: "Data" },
  { value: "app", label: "App" },
];

const HeaderNav = dynamic(() => import("@/components/looks/settings/header-nav").then((m) => m.HeaderNav), {
  loading: () => null,
});

/** The Settings section switch, in whichever header look the account picked. */
export function SectionNav({ value, onChange }: { value: SettingsTab; onChange: (v: SettingsTab) => void }) {
  const kind = useLook("settings").header;
  if (kind === "side") return <SideMenu<SettingsTab> value={value} onChange={onChange} options={TABS} />;
  if (kind === "line" || kind === "tiles" || kind === "scroll" || kind === "sticky")
    return <HeaderNav kind={kind} value={value} onChange={(v) => onChange(v as SettingsTab)} options={TABS} />;
  return (
    <Segmented<SettingsTab> label="Settings section" value={value} onChange={onChange} options={TABS} className="flex w-full" />
  );
}
