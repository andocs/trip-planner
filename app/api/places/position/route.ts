import { placePosition } from "@/lib/places/google";
import { placesRoute } from "@/lib/places/route";
import { DetailsBody } from "@/lib/places/schemas";

/**
 * Owner only. The current position of a saved place, asked for when its stored copy has passed Google's 30-day limit.
 * Reserved against the "details_pro" cap, which the database already has (the call itself is the cheaper Essentials tier).
 */
export async function POST(request: Request) {
  return placesRoute(request, DetailsBody, { sku: "details_pro", needsGoogleKey: true }, async (body) =>
    placePosition(body.placeId),
  );
}
