import { PageSkeleton } from "@/components/trip-gate";

/** Shown at once when a tab is tapped, inside the app shell, until that screen is ready. One file covers every screen. */
export default function Loading() {
  return <PageSkeleton />;
}
