import { Compass, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GateLayout, gateTitle } from "./gate-layout";

/** Shown when something breaks while drawing a page. Never prints the error itself (it can name tables or keys). */
export function ErrorScreen({ onRetry }: { onRetry?: () => void }) {
  return (
    <GateLayout>
      <h1 className={gateTitle}>Something went wrong</h1>
      <p className="text-fg-muted">
        This page could not be shown. Your trip is safe; try again, or go back to the start.
      </p>
      {onRetry && (
        <Button size="lg" className="mt-1.5 w-full" onClick={onRetry}>
          <TriangleAlert className="size-5" aria-hidden />
          Try again
        </Button>
      )}
      <Button asChild variant="secondary" size="lg" className="w-full">
        <Link href="/">Back to the trip</Link>
      </Button>
    </GateLayout>
  );
}

/**
 * Shown inside the app shell when one screen crashes: the sidebar and tabs stay, only the page area is replaced, so the
 * other screens are one tap away. Never prints the error itself.
 */
export function PageError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <Card role="alert" className="grid max-w-130 gap-3">
        <span className="grid size-11 place-items-center rounded-[calc(14px*var(--rs,1))] bg-danger-tint text-danger" aria-hidden>
          <TriangleAlert className="size-5.5" strokeWidth={2.4} />
        </span>
        <p className="text-fg-muted">
          This screen could not be shown. Your trip is safe; try again, or go back to the start. The other tabs still
          work.
        </p>
        <Button size="lg" className="w-full" onClick={onRetry}>
          Try again
        </Button>
        <Button asChild variant="secondary" size="lg" className="w-full">
          <Link href="/">Back to the trip</Link>
        </Button>
      </Card>
    </div>
  );
}

/** Shown for an address that does not exist. */
export function NotFoundScreen() {
  return (
    <GateLayout>
      <h1 className={gateTitle}>Page not found</h1>
      <p className="text-fg-muted">That address does not lead anywhere in this trip planner.</p>
      <Button asChild size="lg" className="mt-1.5 w-full">
        <Link href="/">
          <Compass className="size-5" aria-hidden />
          Back to the trip
        </Link>
      </Button>
    </GateLayout>
  );
}
