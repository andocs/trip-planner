"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { ToggleGroup } from "radix-ui";
import type { ThemePref } from "@/components/theme";
import { Card, CardTitle } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { useClientValue } from "@/lib/use-client-value";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ThemePref; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Night", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function ThemeView({
  kind,
  pref,
  onChange,
}: {
  kind: "tiles" | "icons" | "switch" | "swatch";
  pref: ThemePref;
  onChange: (p: ThemePref) => void;
}) {
  const systemDark = useClientValue(() => window.matchMedia("(prefers-color-scheme: dark)").matches, false);
  const night = pref === "dark" || (pref === "system" && systemDark);

  return (
    <Card>
      <CardTitle>Theme</CardTitle>
      {kind === "icons" ? (
        <Segmented<ThemePref>
          label="Theme"
          value={pref}
          onChange={onChange}
          options={OPTIONS.map(({ value, label, Icon }) => ({ value, label, icon: <Icon className="size-4" aria-hidden /> }))}
          className="mt-3 flex w-full sm:w-fit"
          itemClassName="min-w-0 px-2 sm:px-4"
        />
      ) : kind === "switch" ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 font-bold">
          <span className="inline-flex items-center gap-2">
            <Sun className="size-[18px]" aria-hidden />
            Light
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={night}
            aria-label="Night mode"
            onClick={() => onChange(night ? "light" : "dark")}
            className="grid h-11 w-16 place-items-center"
          >
            <span className={cn("relative h-[34px] w-16 rounded-full", night ? "bg-teal" : "bg-line-strong")}>
              <span
                className={cn(
                  "absolute top-1 left-1 size-[26px] rounded-full bg-surface transition-transform motion-reduce:transition-none",
                  night && "translate-x-[30px]",
                )}
              />
            </span>
          </button>
          <span className="inline-flex items-center gap-2">
            <Moon className="size-[18px]" aria-hidden />
            Night
          </span>
          <button
            type="button"
            aria-pressed={pref === "system"}
            onClick={() => onChange("system")}
            className="ml-auto min-h-11 rounded-full px-3 text-sm text-fg-muted hover:bg-surface-2 aria-pressed:bg-teal-tint aria-pressed:text-fg"
          >
            Follow system
          </button>
        </div>
      ) : (
        <ToggleGroup.Root
          type="single"
          value={pref}
          onValueChange={(v) => v && onChange(v as ThemePref)}
          aria-label="Theme"
          className={cn("mt-3", kind === "tiles" ? "grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2.5" : "flex flex-wrap gap-5")}
        >
          {OPTIONS.map(({ value, label }) => (
            <ToggleGroup.Item
              key={value}
              value={value}
              className={cn(
                "group flex min-w-0 flex-col items-center gap-2 font-bold",
                kind === "tiles" && "rounded-[calc(20px*var(--rs,1))] bg-surface-2 p-2.5 data-[state=on]:bg-teal-tint data-[state=on]:ring-2 data-[state=on]:ring-teal",
                kind === "swatch" && "text-sm",
              )}
            >
              {kind === "tiles" ? (
                <span className={`look-pv look-pv-${value}`} aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span
                  className={`look-swatch look-pv-${value} ring-[3px] ring-line-strong group-data-[state=on]:ring-4 group-data-[state=on]:ring-teal`}
                  aria-hidden
                >
                  <i />
                </span>
              )}
              {label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      )}
    </Card>
  );
}
