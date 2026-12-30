"use client";

import { Card, CardTitle } from "@/components/ui/card";
import type { AppSettings } from "@/lib/app-settings";
import { useAppSettingsQuery, useSaveAppSettings } from "@/lib/queries/app-settings";
import { cn } from "@/lib/utils";

const SWITCHES: { key: keyof AppSettings; label: string; text: string }[] = [
  {
    key: "discover",
    label: "Discover tab",
    text: "Search Google for hotels, food and sights. When off, the tab is hidden.",
  },
  {
    key: "googlePhotos",
    label: "Google photos",
    text: "Fetch a photo from Google when a place has no free one. When off, the place shows its category picture.",
  },
];

/** The admin's switches for the features that call Google, for the whole app. The page shows this card to the admin only. */
export function GoogleFeatures() {
  const { data, isError } = useAppSettingsQuery();
  const save = useSaveAppSettings();
  return (
    <Card>
      <CardTitle>Google features</CardTitle>
      <p className="mt-1 text-sm text-fg-muted">For the whole app, every trip. Only you see this.</p>
      <div className="mt-3 space-y-3">
        {SWITCHES.map(({ key, label, text }) => {
          const on = data?.[key] ?? true;
          return (
            <div key={key} className="flex min-h-14 items-center justify-between gap-4">
              <div className="min-w-0">
                <p id={`google-${key}`} className="font-semibold">
                  {label}
                </p>
                <p id={`google-${key}-text`} className="mt-0.5 text-sm text-fg-muted">
                  {text}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={`google-${key}`}
                aria-describedby={`google-${key}-text`}
                disabled={!data || save.isPending}
                onClick={() => save.mutate({ [key]: !on })}
                className="grid h-11 w-13 shrink-0 place-items-center rounded-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              >
                <span
                  className={cn(
                    "relative h-[30px] w-13 rounded-full transition-colors motion-reduce:transition-none",
                    on ? "bg-teal" : "bg-surface-2 ring-2 ring-fg-muted ring-inset",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-[5px] left-[5px] size-5 rounded-full transition-transform motion-reduce:transition-none",
                      on ? "translate-x-[22px] bg-ground" : "bg-fg-muted",
                    )}
                  />
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-fg-muted">
        {isError
          ? "Couldn't load these switches, so everything is on. If this stays, the database needs its latest update."
          : "Turning one off also blocks its calls to Google. The itinerary map keeps working."}
      </p>
    </Card>
  );
}
