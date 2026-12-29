# ui-4: Settings 'Your look' slider and roundness, pills and postcard frame controls

_2026-12-29 12:38_

- Card "Your look" in Settings > App (and the view-only body): page and part chips, one slide per built option drawing the real component with trip data (sample rows for empty tables), Use, dots, arrows, style chips, reset, "how it looks today".
- Previews are drawn at page width and scaled to the slide; no Google map; inert.
- Roundness, pills and frame apply app-wide (lib/looks-style.ts; radius classes scale by --rs).
- View-only guests are not offered the Trip form and Budget categories looks.
- Stays: the Add button now appears once stays have loaded (it moved, closing an open menu).
- Checks: tsc, lint, 546 unit, 206 e2e passed (8 skipped); Night screenshots of 40 parts, desktop and phone. Not run: Light theme review, check:rls, check:real-build.
