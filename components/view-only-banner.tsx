"use client";

import { Eye } from "lucide-react";
import { useCanEdit, useTrip } from "@/components/trip-gate";

/** Shown to viewers only: says why there are no edit controls. (An archived trip has its own banner.) */
export function ViewOnlyBanner() {
  const archived = !!useTrip().archived_at;
  if (useCanEdit() || archived) return null;
  return (
    <div
      role="status"
      className="mb-3 flex items-center gap-2.5 rounded-[calc(14px*var(--rs,1))] bg-teal-tint px-3.5 py-2.5 text-sm font-bold text-teal"
    >
      <Eye className="size-[18px] shrink-0" aria-hidden />
      <span>
        View only{" "}
        <span className="font-medium text-fg-muted">
          · only the trip owner can make changes. You can vote and comment on ideas.
        </span>
      </span>
    </div>
  );
}

/** Empty-state copy: owners get the nudge to add something; viewers are told the owner is still planning. */
export function EmptyText({ children }: { children: React.ReactNode }) {
  return useCanEdit() ? <>{children}</> : <>Nothing here yet. The trip owner is still planning.</>;
}
