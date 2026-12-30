# fix-arrange-credit: Arrange cards keeps each page's own layout; photo credits take their colour from the photo

_2026-12-30 13:19_

- Arrange cards: moving a card used to replace the page's layout with a generic grid (Home, Spend, Pack, Settings; small spacing shifts on Stays and Flights). Pages now have one slot per card and arranging only changes which card sits in which slot, also while arranging. Two cards trade places. Files: lib/arrange.ts, components/arrange/arrange.tsx, the page layouts.
- Saved desktop orders in the old four-list form are read row by row; new saves are one list. No database change.
- Done no longer shows the old order for a moment.
- Photo credit: the label's two colours were never defined. components/photos/photo-credit.tsx + lib/photos/tone.ts read the photo's own colour (AA contrast on every colour); white on dark when the photo's site does not allow reading it. Used on stays, places, Discover and Add a photo.
- Checks: tsc, lint, 565 unit, check:real-build pass; e2e 261 pass, 1 failure (the itinerary + menu tests lose a race with the bottom bar now and then; passed on re-run).
