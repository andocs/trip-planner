"use client";

import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTrip } from "@/components/trip-gate";
import { sampleRows, type SampleRefs, type SampleTable, type SampleTrip } from "@/lib/looks-sample";
import { qk } from "@/lib/queries/keys";
import { fetchRows } from "@/lib/queries/table";
import { PREVIEWS, type PreviewPage, type Previews } from "./registry";

// A copy of SCREEN_TABLES in lib/queries/prefetch.tsx, which is server-only. Keep the two the same.
const PAGE_TABLES: Record<PreviewPage, SampleTable[]> = {
  home: ["expenses", "categories", "travelers", "destinations", "packing_items", "itinerary_items", "flights", "gifts", "reminders", "hotel_ideas", "food_places", "attractions"],
  spend: ["expenses", "categories", "travelers", "flights", "hotel_ideas"],
  itinerary: ["itinerary_items", "hotel_ideas", "destinations"],
  flights: ["flights", "transfers", "hotel_ideas", "expenses", "categories"],
  stays: ["hotel_ideas", "flights", "expenses", "categories"],
  places: ["food_places", "menu_items", "attractions", "hotel_ideas", "votes", "comments"],
  pack: ["packing_items", "travelers", "gifts", "reminders"],
  settings: ["travelers", "destinations", "categories"],
};

/** Sample rows point at travelers and categories, so those two are filled first. */
const rank = (t: SampleTable) => (t === "travelers" || t === "categories" ? 0 : 1);

/** A copy of everything the app has loaded, with made-up rows in the tables that are empty. */
function seed(real: QueryClient, trip: SampleTrip, tables: SampleTable[]): QueryClient {
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, gcTime: Infinity, retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false },
    },
  });
  for (const q of real.getQueryCache().getAll()) {
    if (q.state.data !== undefined) client.setQueryData(q.queryKey, q.state.data);
  }
  for (const table of [...tables].sort((a, b) => rank(a) - rank(b))) {
    const key = qk.table(table, trip.id);
    if (client.getQueryData<unknown[]>(key)?.length) continue;
    const refs: SampleRefs = {
      travelers: client.getQueryData<SampleRefs["travelers"]>(qk.table("travelers", trip.id)) ?? [],
      categories: client.getQueryData<SampleRefs["categories"]>(qk.table("categories", trip.id)) ?? [],
    };
    client.setQueryData(key, sampleRows(table, trip, refs));
  }
  return client;
}

export type PreviewData = { page: PreviewPage; client: QueryClient; previews: Previews };

/** The previews of one page and the cache they read. Null while loading, "error" if the previews could not be loaded. */
export function usePreviewData(page: PreviewPage): PreviewData | "error" | null {
  const real = useQueryClient();
  const { id, start_date, home_currency, foreign_currency } = useTrip();
  const [state, setState] = useState<PreviewData | { page: PreviewPage; failed: true } | null>(null);

  useEffect(() => {
    let live = true;
    const tables = PAGE_TABLES[page];
    const load = async () => {
      // A table that cannot be read (no signal) just gets sample rows.
      await Promise.all(
        tables.map((t) =>
          real
            .ensureQueryData({ queryKey: qk.table(t, id), queryFn: () => fetchRows(t, id), networkMode: "always" })
            .catch(() => undefined),
        ),
      );
      const previews = await PREVIEWS[page]();
      if (live) setState({ page, previews, client: seed(real, { id, start_date, home_currency, foreign_currency }, tables) });
    };
    load().catch(() => {
      if (live) setState({ page, failed: true });
    });
    return () => {
      live = false;
    };
  }, [page, real, id, start_date, home_currency, foreign_currency]);

  if (state?.page !== page) return null;
  return "failed" in state ? "error" : state;
}
