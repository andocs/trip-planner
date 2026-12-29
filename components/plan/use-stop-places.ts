"use client";

import { ideaForItem } from "@/lib/activity-details";
import type { Idea } from "@/lib/drafts";
import { useIdeas } from "@/lib/queries/ideas";
import { useImages, usePhotoUrls } from "@/lib/queries/images";
import type { ItineraryItem } from "./itinerary-sheet";

/** The place and the photos behind each activity. Shared by the Itinerary and its Settings previews. */
export function useStopPlaces() {
  const { ideas } = useIdeas();
  const { byIdea: imagesBy } = useImages();
  const urlOf = usePhotoUrls();
  const ideaOf = new Map(ideas.map((i) => [i.key, i]));
  /** The place an activity reads as: its board idea (with its own category details over it), or a stand-in from its own details. */
  const placeOfItem = (item: ItineraryItem): Idea | undefined =>
    ideaForItem(item, item.source_table && item.source_id ? ideaOf.get(`${item.source_table}:${item.source_id}`) : undefined);
  /** An activity's own photos first, then those of the board idea it came from. */
  const imagesOf = (item: ItineraryItem, idea?: Idea) => [...(imagesBy.get(`itinerary_items:${item.id}`) ?? []), ...(idea ? (imagesBy.get(idea.key) ?? []) : [])];
  return { ideas, urlOf, placeOfItem, imagesOf };
}
