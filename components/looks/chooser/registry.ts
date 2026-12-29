import type { ComponentType } from "react";
import type { LookPage } from "@/lib/looks";

export type PreviewPage = Exclude<LookPage, "style">;
export type Previews = Record<string, ComponentType>;

/** Each page's previews, loaded only when that page is picked. */
export const PREVIEWS: Record<PreviewPage, () => Promise<Previews>> = {
  home: () => import("@/components/looks/home/previews").then((m) => m.previews),
  itinerary: () => import("@/components/looks/itinerary/previews").then((m) => m.previews),
  places: () => import("@/components/looks/places/previews").then((m) => m.previews),
  stays: () => import("@/components/looks/stays/previews").then((m) => m.previews),
  flights: () => import("@/components/looks/flights/previews").then((m) => m.previews),
  spend: () => import("@/components/looks/spend/previews").then((m) => m.previews),
  pack: () => import("@/components/looks/pack/previews").then((m) => m.previews),
  settings: () => import("@/components/looks/settings/previews").then((m) => m.previews),
};
