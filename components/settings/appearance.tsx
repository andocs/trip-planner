"use client";

import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { useTheme, type ThemePref } from "@/components/theme";
import { Card, CardTitle } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";

const ThemeView = dynamic(() => import("@/components/looks/settings/theme-views").then((m) => m.ThemeView), {
  loading: () => null,
});

export function Appearance() {
  const [pref, setPref] = useTheme();
  const kind = useLook("settings").theme;
  if (kind === "tiles" || kind === "icons" || kind === "switch" || kind === "swatch")
    return <ThemeView kind={kind} pref={pref} onChange={setPref} />;
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <CardTitle>Theme</CardTitle>
      <Segmented<ThemePref>
        label="Theme"
        value={pref}
        onChange={setPref}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Night" },
          { value: "system", label: "System" },
        ]}
      />
    </Card>
  );
}
