# PROJECT_STATE

<!-- Single source of truth. Written only by haiku-logger. Everything above END SUMMARY must stay short (about 80 lines): Sonnet and /where-am-i read only that part. -->

## 1. What we're building
trip-planner is an existing, deployed Next.js 16 + Supabase (Singapore) + Google Maps trip planning app (scratch-first: drafts/voting, itinerary with map, flights as boarding passes, stays as booked hotel ideas, spend with splits and payment details, offline read-only mode, read-only share link, weather, ICS/JSON backups). Full handover is in CLAUDE.md. Current work: multiple trips per person (issue #43).

## 2. Current phase & active slice

- **Phase:** 3 Revisions: UI overhaul
- **Active slice / milestone:** ui-1, ui-2, ui-3, ui-5 to ui-8 built
- **Gate:** none
- **Next action:** Merge the PR once CI passes, then check the live app: itinerary map, Arrange menu, Google switches
- **User to-do now:** (1) look at the rev-3 screens (Spend Planned/Paid, place tick and dishes, flight groups) and the presence avatars with two accounts in a browser; (2) optionally run `npx supabase start`, then `npm run check:rls` and `npm run check:real-build` locally; (3) decide whether to look at the 2 npm audit findings
- **Working tree:** expense fix on fix/expense-row-click (components/spend/expense-log.tsx, e2e/planned-budget.spec.ts); branch fix/presence-rls-check still exists (PR #50 merged)

## 3. Execution log

- earlier: 15 events (2026-12-16 to 2026-12-16) covering night audit, finding 7 mockup, night fixes + home, hydration bug, merge, ci real-build, audit, ui-overhaul
- earlier: 15 events (2026-12-07 to 2026-12-16) covering expense row click, process, rev-5 + rev-T, rev-6, rev-7, rev-8, UI/UX audit, rev-9, finding 1 mockup, finding 1 built, finding 6 mockup, finding 6 built, merge
- earlier: 15 events (2026-11-19 to 2026-12-07) covering Phase 1 to rev-4 build, rev-4, rev-4 fix, process, expense row click
- 2026-12-16 15:49 | ui-overhaul | Round 9: Stays per-component mockup (design/mockups/ui-overhaul-stays.html): header 5 looks, summary 5, nights coverage 4 (new add-on), stay card 5 (Stay Pass, Key Card, Date Tiles, Receipt, Photo Overlay), status 4, layout 5. Verified snapshots captured from the demo backend (servers stopped, tsconfig reverted). Spend, Pack and Settings remain. Not built. | -
- 2026-12-16 17:23 | ui-overhaul | Round 10: Spend per-component mockup (design/mockups/ui-overhaul-spend.html): layout 4, header 5, budget 5, filters 4 (working), expenses 5, categories 5, balance 5, settle up 5. Desktop only; phone keeps its tabs. Verified snapshots captured on a free port (54321 was refused on this machine; used 58321). Pack and Settings remain. Not built. | -
- 2026-12-16 17:35 | ui-overhaul | Round 11: Pack per-component mockup (design/mockups/ui-overhaul-pack.html) with a Screen switch for Packing, Pasalubong and Reminders (three verified snapshots): header/tabs 5, progress 5, layout 4, filters 4, packing lists 5, gifts 5, composer 4, reminders list 5. Items tick, filters filter, reminders can be added. Settings is the only page left. Not built. | -
- 2026-12-16 17:52 | ui-overhaul | Round 12: Settings per-component mockup (design/mockups/ui-overhaul-settings.html) with a Screen switch for Trip, People, Data, App: header/tabs 5, trip form 4 (restyles the real fields), destinations 5, budget categories 5, travelers 4, invite link 4, view-only link 3, trip tools 4, start over 3, theme 4 (switches the mockup's Light/Night), account 3. All nine pages now have per-component mockups; next is the user's picks, then revision slices. Not built. | -
- 2026-12-21 17:23 | ui-overhaul | Round 13: gallery and shell pages phone-safe (drawer, one frame at a time, shareable link via #hash); Look panel with roundness presets, pills and postcard frame colour (Clay default replaces cream); mockups only | -
- 2026-12-21 17:41 | ui-overhaul | Round 14: Home and Spend choices now work on phones (one-column hero, layout and component looks); all 8 pages verified: every option changes the phone frame; shared copy refreshed | -
- 2026-12-22 11:19 | ui-overhaul | Round 15: tap-to-pick: tap a part of the proposed page to highlight it and open a bottom bar with its looks (part list, prev/next, Pick or Use page); slim one-row header, Look sheet holds roundness/pills/frame (and theme/link on phones); pick-map.mjs + check-pick.mjs (all parts found in every option; fixed Flights Inline details showing nothing and a Settings theme-key clash) | -
- 2026-12-22 18:47 | ui-overhaul | Round 16: gallery remembers picks per device, named saved looks, whole-gallery links, Send my picks to a private inbox (design/tools/ui-overhaul/serve.mjs: 8765 gallery to forward, 8766 inbox private; received looks in design/looks). Check: design/tools/check-looks.mjs. Mockup tooling only, no app code. | -
- 2026-12-29 11:18 | ui-overhaul | User decided: their picks become the default look, and each account can customize its look in Settings. Handoff for a new chat: design/HANDOFF-ui-overhaul.md | -
- 2026-12-29 11:18 | ui-overhaul | Correction: the 'joe' look is not the user's; removed from the handoff as the default. User's own picks not received yet | -
- 2026-12-29 11:19 | ui-overhaul | Received the user's own picks (Look 3), saved as design/looks/owner-look-3.json; this is the default look to build. Handoff updated | -
- 2026-12-29 11:29 | ui-overhaul | Look 3 confirmed; all 324 options selectable, guests included. Settings look chooser mockup ready (ui-overhaul-chooser.html), awaiting approval | -
- 2026-12-29 11:41 | ui-overhaul | User wants to see the real component in Settings: added chooser version C (live previews of each option), awaiting approval | -
- 2026-12-29 11:42 | ui-overhaul | Chooser version C changed to a slider of real component previews at the user's request; awaiting approval | -
- 2026-12-29 11:43 | ui-overhaul | Slider chooser approved; planned slices ui-1 to ui-16 | -
- 2026-12-29 11:50 | ui-1 | Look registry, user_looks (migration 37), LookProvider; tsc, lint, 536 unit tests pass; started 5 parallel page tasks | -
- 2026-12-29 12:12 | ui-3,5-8 | All 39 default picks built (parallel tasks) plus Slate palette. tsc, lint, 542 unit, 201 e2e pass (8 skipped). Fixed flights overflow and old green hero colours. check:rls and check:real-build not run (Docker off). Uncommitted on ui/1-foundation | -
- 2026-12-29 13:18 | ui-17 | Mockup revised: Arrange cards moved into a kebab menu on each page's header (user's request); Flights summary strip is now a fixed header. | -
- 2026-12-29 14:24 | ui-17 | Docker back: SQL suite 391, live RLS 157, check:real-build passed. Added card-order RLS checks; fixed a month filter in one SQL check. | -
- 2026-12-29 14:49 | ui-9..12 | tsc, lint, 551 unit, Playwright pass (look-chooser tests updated for more options). Night screenshots sampled. Up-front JS grew about 5 KB per screen (cause not investigated). | -
- 2026-12-29 16:26 | ui-13..16 | tsc, lint, 556 unit, Playwright 226 passed / 8 skipped, check:real-build pass. Up-front JS now about 8 to 12 KB per screen above the pre-options baseline (cause not investigated). | -
- 2026-12-29 16:40 | ship | UI overhaul (ui-1 to ui-17) merged (PR #58, 26ab983); CI passed on the PR; all merged branches deleted, local and remote. | 26ab983
- 2026-12-30 11:41 | fix/arrange-menu-and-map-positions | Arrange menu no longer hides when the saved order cannot load; saved map positions are refreshed when older than 30 days (app/api/places/position). Uncommitted. | -
- 2026-12-30 12:10 | wide-google | Built and checked, uncommitted on fix/arrange-menu-and-map-positions | -
- 2026-12-30 12:21 | wide-google | User ran migrations 37 and 38 on production; approved commit, PR and merge | -

## 4. Open questions

- [x] Q1: When you already have a trip and open an invite link, add it to your list (recommended) or replace the current trip? -> Add it to the list (does not replace the current trip)
- [x] Q2: Should "Start a new trip" stay as its own explicit action? -> Yes: "Start a new trip" archives the current trip; a plain "New trip" archives nothing
**Backlog / unverified** (not questions; check when relevant):
- Real Google map untested (no key in e2e): pin click, centring, map keeps its place across screens, Maps load count
- Offline mode untested on a real phone and Safari
- CSP: Report-Only directives to move into the enforced header once a deploy shows no console violations
- Mobile "Add idea" placement undecided (mockup first)
- Sentry needs a DSN
- zod on the client (largest remaining bundle lever)
- Phase 6 loading skeletons for tab switches (mockup not approved)
- Optional archived-trips RLS migration (not started; RLS refuses edits on archived trips; archived read-only is app-only today). Next free migration number is 37 (36 is presence, applied by the user)
- rev-4 presence: real Supabase private-channel behaviour untested (fake only); RLS checks and check:real-build not run locally (Docker off); CI RLS job failed on PR #49, now passes on PR #50
- npm audit: `npm ci` reported 2 vulnerabilities (1 high, 1 critical); not investigated
- Flaky e2e watch items (seen once each, not reproducible in 15 serial repeats): e2e/itinerary.spec.ts 'Add after Lake walk'; e2e/links-photos-map.spec.ts:388 'a day may end on a commute'. e2e/multi-trip.spec.ts:85 was flaky before rev-3/rev-4 (fixed in PR #50)
- rev-3 screens not yet seen in a browser by Claude: Spend Planned/Paid, place tick and dishes, flight groups
- e2e/itinerary.spec.ts "Add after Lake walk" hover test flaked once (timed out, then passed)
- Deferred from the 2026-12-15 audit: hide-amounts toggle on Spend/Home (not chosen); stale on_date in Excel export and share link (decision pending, docs/audit/duplicate-facts.md); screen-by-screen UI/UX audit (user wants it after all slices)

## 5. Token & usage ledger
Source: transcript (falls back to `estimate` with `~` numbers). in = fresh input + cache writes, cached = cache reads, out = output.

| Scope | Haiku in | Haiku cached | Haiku out | Sonnet in | Sonnet cached | Sonnet out | Note |
|---|---|---|---|---|---|---|---|
| **Cumulative** | 2,852,318 | 12,228,101 | 275,861 | 158,752 | 21,390,024 | 82,949 | script returned 0 for Sonnet (again on 2026-12-06); Sonnet figures kept from previous row |
| Phase 1 | 2,089 | 24,846 | 691 | 1,801 | 179,296 | 565 | adoption only |
| Slice 1: Switcher mockup | 199,184 | 829,930 | 19,662 | 45,116 | 4,518,351 | 24,235 | |
| Slice 2: Migration 34 | 191,923 | 982,328 | 25,556 | 54,478 | 8,382,335 | 33,410 | |
| Slice 3: Server routes take trip id | 84,266 | 499,240 | 21,717 | 10,124 | 1,302,969 | 4,302 | script row; no start mark existed for slice-3, treat as approximate |
| rev-3 (3a+3b+3c, one slice): Planned/Paid, planned food and tickets, flight groups | 494,344 | 4,050,786 | 72,998 | 265,286 | 15,011,139 | 73,106 | script row (`row "rev-3" rev-3a`, mark rev-3a); replaces the earlier rev-3a row |

<!-- END SUMMARY -->

---

## Slice plan

| # | Slice | Depends on | Run | Status | Branch |
|---|---|---|---|---|---|
| 1 | Switcher mockup + approval, revision 4 (issue #43) | none | sequential | approved | feat/multiple-trips |
| 2 | DB migration 34: my_trips(), trip_bootstrap(p_trip), create-trip without archiving, RLS checks | 1 | sequential | complete, merged (PR #44); approval never recorded in log | feat/multiple-trips |
| 3 | Server routes take trip id and check membership (weather, load-example; places/photos/geocode admin-only, unchanged) | 2 | sequential | approved (commit 426d29b) | feat/multiple-trips |
| 4a | Trip id explicit in the app: trip id provider, activeTrip query keyed by trip id, bootstrap by id; NO URL change; existing tests unchanged | 3 | sequential | complete, merged (PR #44, 19e6ee1) | feat/multiple-trips |
| 4b | Routing /t/[tripId]/... with redirects from old paths, last-used-trip cookie, service worker paths, e2e helper; TripGate/decideAccess by route | 4a | sequential | complete, merged (PR #44, 19e6ee1) | feat/multiple-trips |
| 5 | Trip switcher UI, new-trip flow, invite-link behaviour | 1, 4 | sequential | complete, merged (PR #44, 19e6ee1) | feat/multiple-trips |
| 6 | Offline cache and realtime keyed by trip id; real-build check with a user on two trips | 4 | sequential | complete, merged (PR #44, 19e6ee1) | feat/multiple-trips |
| rev-1 | New icons (10 mockups: favicon + side panel logo), wider side panel (w-60 -> w-68), remove outline on Plan Day buttons | none | sequential | complete, merged (PR #46, e5365f9) | rev/1-sun-icon |
| rev-2 | Theme colour: manifest theme_color and layout themeColor set to #0E6B5C (icon teal); background_color unchanged | none | sequential | complete, merged (PR #47, df518b3) | rev/2-theme-colour |
| rev-3 | Milestone: planning (3a, 3b, 3c below); mockup design/mockups/rev3-planned-and-flight-groups.html (gitignored; keeps the real boarding-pass look for flights) | none | sequential | complete, merged (PR #48, c1d48a4; merge 6d58dd2) | rev/3-planned-and-flights |
| rev-3a | Spend: expenses get status planned/paid (migration 35: expenses.status default 'paid' with column grant; ExpenseSheet segmented switch). Planned total adds planned expenses, but not expenses linked via source_table/source_id (no double count); Spent excludes planned. RLS checks, database.types, backup/export | rev-3 | one at a time; stop for review after build | complete, merged (PR #48, c1d48a4) | rev/3-planned-and-flights |
| rev-3b | Entrance fees and food: "Count in planned budget" tick stored in details jsonb (no migration); food dishes list + service charge % in details; budget.ts adds ticked places; fix confirm-gate wording | rev-3 | one at a time, after 3a | complete, merged (PR #48, c1d48a4; confirm-gate wording not changed) | rev/3-planned-and-flights |
| rev-3c | Flight groups: derive groups by date+from+to in lib/flights.ts (labels Outbound/Transfer/Return); star sets that flight to Planned and the others in the group to Maybe; Fares total counts in-plan statuses only (no migration) | rev-3 | one at a time, after 3b | complete, merged (PR #48, c1d48a4) | rev/3-planned-and-flights |
| rev-4 | Presence avatars: avatar with a green dot for each other person currently in the trip (viewers included; initials or Google photo; name on hover/tap). Desktop: under the trip card in the rail; phones: next to the trip chip on Home. Supabase Realtime Presence (no table, no migration). Mockup first: Light + Night, 44px targets, no emoji | rev-3 | queued after rev-3; mockup needs approval before coding | complete, merged (PR #49, 9567c6e; merge 53ee806); RLS check order fix merged in PR #50 | rev/4-presence |
| rev-4 fix | Presence RLS check: move the presence block before regenerate_invite in scripts/rls-check.ts (CI job "Database access rules" failed on PR #49 because the invite link was replaced first) | rev-4 | one at a time | complete, merged (PR #50, 0b52849; branch commit 3520dbe) | fix/presence-rls-check |
| rev-5 | BATCH A, data safety (no UI): write rollbacks (useMoveItems, useSavePlace, useConfirmIdea, useRemovePhoto/useMakeCover) + missing undo (photo removal, vote removal; guest revoke asks first). Accept: a forced failure at each step leaves no partial data; undo works; tests | none | sequential | complete, in main (f266100) | rev/5-data-safety |
| rev-6 | BATCH B, resilience UI: loading.tsx skeletons (8 routes + /t mirrors; covers Phase 6) + per-route error boundaries. Mockup (Light + Night) approved first | none | sequential | complete, in main (6e7df29) | rev/6-resilience |
| rev-7 | BATCH C, accessibility: list the 10-11px text and sub-44px controls really on phones, user approves the list, then fix | none | sequential | complete, in main (685deab) | rev/7-text-touch |
| rev-8 | BATCH D, hygiene: npm audit (1 high, 1 critical); duplicate-fact report (fare vs expense, on_date vs trip start, details.place copy; report only); unit tests for components/ui, plan, settings, board | none | sequential | complete, in main (b6d3749) | rev/8-hygiene |
| rev-T | Test speed: vitest isolate:false (unit 9.7s to 5.0s, shuffled run passes); Playwright E2E_SKIP_BUILD=1 and --workers trial | none | sequential | complete, in main (b14d8fa) | rev/t-test-speed |
| expense row click | Desktop expense row opens the edit sheet for editors (components/spend/expense-log.tsx); two e2e tests in e2e/planned-budget.spec.ts | none | one at a time | complete, merged (PR #51, ff5458f) | fix/expense-row-click |
| ui-1 | Look foundation and per-account storage | - | sequential | built; checks passed; migration 37 not yet applied to production | ui/1-foundation |
| ui-2 | Slate palette, page-wide design changes and style controls | ui-1 | sequential | built; accepted | ui/2-palette |
| ui-3 | Home: the 7 picks | ui-2 | sequential | built; awaiting your review | ui/3-home |
| ui-4 | Settings slider chooser (Your look) | ui-3 | sequential | built; accepted (check:real-build not run, Docker off) | ui/4-chooser |
| ui-5 | Itinerary and Places: the 7 picks | ui-4 | sequential | built; awaiting your review | ui/5-itin-places |
| ui-6 | Stays and Flights: the 10 picks | ui-4 | sequential | built; awaiting your review | ui/6-stays-flights |
| ui-7 | Spend and Pack: the 12 picks | ui-4 | sequential | built; awaiting your review | ui/7-spend-pack |
| ui-8 | Settings: the 3 picks | ui-4 | sequential | built; awaiting your review | ui/8-settings |
| ui-9 | Extra options: Home (29) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/9-options-home |
| ui-10 | Extra options: Itinerary (17) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/10-options-itinerary |
| ui-11 | Extra options: Places (23) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/11-options-places |
| ui-12 | Extra options: Stays (23) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/12-options-stays |
| ui-13 | Extra options: Flights (21) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/13-options-flights |
| ui-14 | Extra options: Spend (32) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/14-options-spend |
| ui-15 | Extra options: Pack (31) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/15-options-pack |
| ui-16 | Extra options: Settings (41) | ui-8 | sequential | built; awaiting your review (uncommitted) | ui/16-options-settings |
| ui-17 | Arrange cards by hand | ui-4 | sequential | built; awaiting your review (uncommitted) | ui/5-arrange |


### ui-1: Look foundation and per-account storage
Goal: the app knows each account's look on the first render. No visible change yet.
- lib/looks.ts: one typed list of pages, parts, options, defaults (= design/looks/owner-look-3.json; parts with no pick = today). Unknown or removed ids fall back to the default. Unit tests.
- Migration 37: one look row per account (only picks that differ from the default), RLS own-row only (guests included), rollback_000037.sql, rls_check.sql + scripts/rls-check.ts.
- LookProvider + useLook(part); the look comes with the server prefetch / boot snapshot (no flash, no hydration mismatch). Non-default variants load lazily.
- Offline: the look is kept in the saved copy.
Accept: lint, tsc, vitest, playwright, check:rls, check:real-build pass. User applies 37 to production before deploy.


### ui-2: Slate palette, page-wide design changes and style controls
Goal: the app-wide part of the design (palettes.css, looks.css, overrides.css) plus Roundness, Pills and Postcard frame as tokens.
Accept: Night checked first then Light, desktop and phone; AA contrast computed; 44 px targets; reduced motion; full gate + check:real-build.


### ui-3: Home: the 7 picks
Goal: Postcard hero, Two-up, Receipt money card, Sticky Notes, Gauge, Passport Stamps, Receipt who-owes; today's version of each stays selectable.
Accept: matches the gallery Look 3 (screenshots compared), owner and viewer, empty states, full gate.


### ui-4: Settings slider chooser (Your look)
Goal: the approved slider (ui-overhaul-chooser.html, version C): page, part, swipe/arrows/dots, Use, See it on the page, style controls, reset to default. Lists only parts with 2+ built options, so it grows with each later slice.
- Previews render the real component with the trip's data (sample data where the trip has none); they never create a Google map (billed; stand-in only). No iframe, security headers unchanged.
- Also in the viewer's tabless Settings body (mock that screen first).
Accept: save failure message, keyboard and touch, one mounted slide plus neighbours, full gate + check:real-build, new e2e.


### ui-5: Itinerary and Places: the 7 picks
Goal: Gradient Pill day header, Category Colour marker, Photo Tile card, Progress Bar; Gradient Banner, Count Chips, Polaroid. Dotted timeline and map stay.
Accept: matches gallery, registered in the chooser, full gate.


### ui-6: Stays and Flights: the 10 picks
Goal: Stays banner, tiles, Day Strip (new), Photo Overlay, Stamp; Flights Summary Strip, Gradient Pill, Soft Glow pass, Chips, Ticket Rows. No gradient on the pass stub.
Accept: matches gallery, registered in the chooser, full gate.


### ui-7: Spend and Pack: the 12 picks
Goal: the 6 Spend and 6 Pack picks. Charts unchanged.
Accept: matches gallery, registered in the chooser, full gate.


### ui-8: Settings: the 3 picks
Goal: Side Menu, Compact Grid, Allocation Bar. After this slice the default look is complete (all 39 picks) and can ship.
Accept: matches gallery, unsaved Trip form survives a tab change, full gate + check:real-build.


### ui-9: Extra options: Home (29)
Goal: the remaining 29 Home options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-10: Extra options: Itinerary (17)
Goal: the remaining 17 Itinerary options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-11: Extra options: Places (23)
Goal: the remaining 23 Places options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-12: Extra options: Stays (23)
Goal: the remaining 23 Stays options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-13: Extra options: Flights (21)
Goal: the remaining 21 Flights options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-14: Extra options: Spend (32)
Goal: the remaining 32 Spend options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-15: Extra options: Pack (31)
Goal: the remaining 31 Pack options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-16: Extra options: Settings (41)
Goal: the remaining 41 Settings options from the gallery, each selectable in the slider. Gallery mockup is the visual reference.
Accept: every option in Night and Light, desktop and phone; variants lazy (npm run analyze:bundle: no growth in up-front JS beyond the registry); full gate.


### ui-17: Arrange cards by hand
### ui-17: Arrange cards by hand
Goal: "Arrange cards" in the header's kebab menu; drag cards (or arrows) then Done, Cancel or Reset. Saved per account, separately for phone and desktop.
- Decisions (user): every page with cards (Home, Spend, Stays, Flights, Pack, Settings; Itinerary and Places have none), arrange on the page, separate phone and desktop layouts; smaller kebab; header add buttons all orange; extra look options (ui-9 to ui-16) come after this.
- Mockup approved: design/mockups/arrange-cards.html (capture: design/tools/arrange-capture.spec.txt, builder: build-arrange-mockup.mjs).
- Code: lib/arrange.ts, lib/queries/arrange*.ts, components/arrange/arrange.tsx; column user_looks.arrange (in migration 37, not yet applied to production).
Accept: saved order survives reload and devices, cards added later still show, keyboard and touch, 44 px targets, viewers included, full gate.

## Decisions & architecture
- Stack: Next.js 16 (App Router, PPR), Supabase Postgres + Auth + Storage (Singapore), TanStack Query, Tailwind 4, shadcn/ui, Google Maps JS, Vitest, Playwright, PGlite.
- Chosen design direction: minimal changes to existing UI; follow existing colours, layout and fonts; design mockups before UI work (gitignored design/mockups/).
- Key decisions:
  - Issue #43 URL scheme: trip id in the URL (/t/[tripId]/...); no limit on live trips.
  - Photo cap 300 per trip; 900 MB storage cap shared.
  - Stop at each gate; no commits or pushes unless the user asks (a merge request counts).
  - Migrations are applied to production by the user by hand, BEFORE the code that needs them is merged.
  - Never print secrets. Run tsc, eslint, npm test (PowerShell), npx playwright test, npm run check:rls (Docker) and npm run check:real-build when relevant.

## Run & verify guide (detected by Scout, kept current)
| What | Command |
|---|---|
| Install deps | npm install |
| Apply DB migrations | Local: `npx supabase start` then `npx supabase migration up`. Production: user runs by hand (no CLI link from here) |
| Seed data | Example seed in the app (load-example); e2e uses fake.stayRows() |
| Start the app | npm run dev |
| URL | http://localhost:3000 |
| Run tests | npm test and npx playwright test (run from PowerShell) |
| Lint / build | npm run lint; npx tsc --noEmit; npm run build |
| Required env vars | NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, GOOGLE_MAPS_SERVER_KEY, NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY, NEXT_PUBLIC_GOOGLE_MAP_ID (local also SUPABASE_SERVICE_ROLE_KEY, APP_URL). Values never printed. |

Other checks: `npm run check:rls` (local Docker), `npm run check:real-build` (opt-in, ~3 min), `npm run analyze:bundle`. gh CLI: C:\Program Files\GitHub CLI\gh.exe.


## Slice handoffs (what the user does after each slice)
<!-- One block per slice/revision, newest first. Format defined in the orchestrate skill. -->

### Slice 3: Server routes take trip id (approved, commit 426d29b)
1. Code: branch feat/multiple-trips, uncommitted until the user says commit.
2. Install deps: none.
3. Database: no new migration; REQUIRES migration 34 already applied in production (weather membership check calls trip_by_id).
4. Config: none.
5. Start: npm run dev; open Itinerary and the weather chips still show.
6. Check: as a trip member weather chips appear; a stranger request to /api/weather?trip=<id> returns 401.
7. Known limits: UI still has one open trip at a time; local Docker supabase was stopped by check:real-build teardown (run `npx supabase start` before the next DB run).

### Slice 2: Migration 34 (complete; gate approval not recorded in log)
1. Code: branch feat/multiple-trips, uncommitted until the user says commit.
2. Install deps: none.
3. Database: apply supabase/migrations/20261203000034_multiple_trips.sql to production by hand (SQL editor). Additive, except it drops start_new_trip(boolean) and recreates it as start_new_trip(boolean, uuid), and replaces is_trip_owner (NULL fix). Existing app calls keep working. Rollback: supabase/rollback/rollback_000034.sql. Check after: `select proname from pg_proc where proname in ('my_trips','trip_by_id','new_trip','archive_trip','restore_trip')` returns 5 rows.
4. Config: none.
5. Start: npm run dev. Nothing visible changes yet.
6. Check: nothing user-visible; local checks listed in the execution log.
7. Known limits: no app code uses the new functions yet (slices 3-6).

## Assumptions, risks & sources
- Assumptions: User confirmed migrations 23-34 are applied to production (2026-11-19). Issue #43 is complete; no other open issue is recorded here. Branch feat/multiple-trips has one unrelated style commit.
- Security / compliance notes: Service role key and Google server key stay server-only. Invite link (trips.join_token) is owner-only. Read-only share links expose only the fields in shared_trip(). Production migrations are applied by the user by hand.
- Token numbers come from Claude Code session transcripts; they exclude anything run outside this project directory.

## Resolved questions

- Q3: Is the look sent as 'joe' (design/looks/1797945013170-c6eeb912.json) the user's own picks? -> No. Joe's look is someone else's; it must not be used as the default. The user's own picks still have to be sent. (2026-12-29)
- Q4: UI overhaul: do the 24 parts with no pick keep the gallery default? -> Withdrawn: the count of 24 came from Joe's look, not the user's. (2026-12-29)
- Q5: UI overhaul: how many of the 324 gallery options should be selectable per account in Settings, and in what order? -> All 324 gallery options selectable per account (2026-12-29)
- Q6: UI overhaul: do view-only guests get their own look setting too? -> Yes, view-only guests get their own look too (2026-12-29)
- Q7: UI overhaul: parts with no pick in the user's own look: keep the gallery default? -> Yes, keep the gallery default for parts with no pick (2026-12-29)
- Q8: Approve design/mockups/wide-pages-and-google-switches.html (full-width pages, Home Arrange menu beside Add, admin Google features switches with migration 38)? -> Approved; Arrange menu stays inside Home's hero (top right) (2026-12-30, ui-1, ui-2, ui-3, ui-5 to ui-8 built)

## Change summary

- ui-4 (2026-12-29): Settings 'Your look' slider and roundness, pills and postcard frame controls -> docs/changelog/ui-4.md
- ui-17 (2026-12-29): Arrange cards built: header kebab, drag and arrows, saved per account and device; header add buttons all orange -> docs/changelog/ui-17.md
- ui-9 (2026-12-29): Home: 30 extra look options -> docs/changelog/ui-9.md
- ui-10 (2026-12-29): Itinerary: extra look options built -> docs/changelog/ui-10.md
- ui-11 (2026-12-29): Places: 23 extra look options built -> docs/changelog/ui-11.md
- ui-12 (2026-12-29): Stays: extra look options built -> docs/changelog/ui-12.md
- ui-13 (2026-12-29): Flights: extra look options built -> docs/changelog/ui-13.md
- ui-14 (2026-12-29): Spend: 31 of 32 extra look options built -> docs/changelog/ui-14.md
- ui-15 (2026-12-29): Pack: extra look options built -> docs/changelog/ui-15.md
- ui-16 (2026-12-29): Settings: extra look options built -> docs/changelog/ui-16.md
- wide-google (2026-12-30): Full-width pages, Arrange menu in Home's hero corner, admin Google switches (migration 38), map positions refreshed after 30 days -> docs/changelog/wide-google.md

## UI inventory

| Page / state | Route & state | Built or changed in | Code | Snapshot | Mockup | Patterns | Verified |
|---|---|---|---|---|---|---|---|
| Settings: Your look card | C:/Program Files/Git/settings | ui-4 | components/looks/chooser | - | design/mockups/ui-overhaul-chooser.html | - | - |
| Settings | C:/Program Files/Git/settings | - | components/screens/settings.tsx | - | design/mockups/wide-pages-and-google-switches.html | - | - |
| Home | C:/Program Files/Git/ | - | components/screens/home.tsx | - | design/mockups/wide-pages-and-google-switches.html | - | - |
