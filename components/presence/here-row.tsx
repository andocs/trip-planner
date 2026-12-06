"use client";

import { Avatar } from "@/components/ui/avatar";
import { hereLabel, splitVisible } from "@/lib/presence";
import { useOthersHere } from "@/lib/presence-store";
import { cn } from "@/lib/utils";

/**
 * The other people who have the trip open right now: initials on their usual colour, a green dot, and who they are.
 * Draws nothing when nobody else is here (and on the server, so there is nothing to mismatch).
 * "rail" = under the trip card in the desktop side panel; "chip" = small, beside the trip chip on Home on phones.
 */
export function HereRow({ variant }: { variant: "rail" | "chip" }) {
  const people = useOthersHere();
  if (people.length === 0) return null;
  const { shown, extra } = splitVisible(people);
  const label = hereLabel(people);
  const rail = variant === "rail";
  const size = rail ? "size-8 text-xs" : "size-7 text-[11px]";
  const ring = rail ? "ring-surface" : "ring-ground";
  return (
    <div role="group" aria-label={label} className={cn("flex items-center gap-2.5", rail ? "min-h-11 px-1" : "pr-1")}>
      <div className="flex -space-x-2 pl-2">
        {shown.map((p) => (
          <span key={p.id} title={p.name} className="relative inline-flex">
            <Avatar name={p.name} className={cn(size, "ring-2", ring)} />
            <span
              aria-hidden
              className={cn(
                "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-[#1f9d55] ring-2 dark:bg-[#4ade80]",
                ring,
              )}
            />
          </span>
        ))}
        {extra > 0 && (
          <span
            aria-hidden
            className={cn("grid shrink-0 place-items-center rounded-full bg-surface-2 font-bold text-fg ring-2", size, ring)}
          >
            +{extra}
          </span>
        )}
      </div>
      {rail && <span className="min-w-0 truncate text-[13px] font-semibold text-fg-muted">{label}</span>}
    </div>
  );
}
