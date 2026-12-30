# wide-google: Full-width pages, Arrange menu in Home's hero corner, admin Google switches (migration 38), map positions refreshed after 30 days

_2026-12-30 12:10_

- Page cap 1040px -> 2288px (components/app-shell.tsx). From 1536px: Places 5 columns (6 from 2200px), Stays 4 (5), Pack lists 3 (4), one column per flight journey, Settings two columns beside the side menu.
- Home: Arrange menu in the hero's top right corner in all nine hero looks; Add sits above the hero. The menu has the same outlined style on every page (approved mockup: design/mockups/wide-pages-and-google-switches.html).
- Arrange menu no longer hides when the saved order can't load.
- Settings > App > Google features (admin only): Discover tab, Google photos. Migration 38 (app_settings, one row; reserve_api_call answers 'off'); rollback_000038.sql. Before the migration runs, everything stays on and the switches are disabled with a note.
- app/api/places/position refreshes saved map positions older than 30 days (details_pro cap).
- Fixed the "current" Home hero's title card class (bottom-14z-10 typo).
- Checks: types, lint, unit 560, e2e 236 passed / 8 skipped, SQL suite 401, live RLS 163, real-build passed.
