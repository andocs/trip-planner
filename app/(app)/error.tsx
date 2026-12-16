"use client";

import { useEffect } from "react";
import { PageError } from "@/components/gate/error-screen";

/**
 * A crash inside one screen. This sits below the app layout, so the sidebar and tabs stay on screen and only the page
 * area is replaced (app/error.tsx, which covers everything, is for crashes outside it).
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Only the digest: it matches the server log line without putting details in the console of a shared device.
    console.error("screen error", error.digest ?? "no-digest");
  }, [error]);
  return <PageError onRetry={reset} />;
}
