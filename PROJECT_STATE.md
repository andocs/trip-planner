# PROJECT_STATE

<!-- Single source of truth. Written only by haiku-logger. Everything above END SUMMARY must stay short (about 80 lines): Sonnet and /where-am-i read only that part. -->

## 1. What we're building
trip-planner is an existing, deployed Next.js 16 + Supabase (Singapore) + Google Maps trip planning app (scratch-first: drafts/voting, itinerary with map, flights as boarding passes, stays as booked hotel ideas, spend with splits and payment details, offline read-only mode, read-only share link, weather, ICS/JSON backups). Full handover is in CLAUDE.md. Current work: multiple trips per person (issue #43).

## 2. Current phase & active slice
- **Phase:** 3 Revisions (adopted; build phase complete, all work merged to main)
- **Active slice / milestone:** rev-4 (presence avatars), built, uncommitted on main. Rev-3 (3a + 3b + 3c) complete and merged (PR #48, commit c1d48a4, merge 6d58dd2). Issue #43 complete (PR #44 19e6ee1, PR #45 99fac5b)
- **Gate:** rev-4 built, waiting for the user's review
- **Next action:** user applies migration 36 to production by hand (supabase/migrations/20261207000036_presence_channel.sql, additive; rollback supabase/rollback/rollback_000036.sql); runs `npx supabase start`, then `npm run check:rls` and `npm run check:real-build` (touches TripGate and realtime; neither was run, Docker off); tries presence with two accounts; then approves. Claude then commits on branch rev/4-presence, pushes, opens a PR, and merges after the user confirms migration 36
- **User to-do now:** review rev-4; apply migration 36 to production; run the checks above; try it with two accounts
- **Working tree:** rev-4 changes uncommitted on main (migration 36 and rollback, components/presence/, lib/presence*.ts, e2e/presence.spec.ts, app-shell, trip-gate, fake-supabase, rls-check, rls_check.sql); PROJECT_STATE.md logged after the build

## 3. Execution log
<!-- newest last: - YYYY-MM-DD HH:MM | phase/slice | what happened or was decided | sha -->
- 2026-11-19 to 2026-11-21 | Phase 1 to rev-1 | Merged summary of 15 earlier entries: project adopted (phase 3); #43 planned as 6 slices, switcher mockup approved, slices 2 to 6 built and merged (PR #44, #45, incl. gap cleanup and last-trip memory; migrations 23 to 34 applied to production); rev-1 icon mockup and build (sun icon, side panel w-68, Plan Day outline) | 426d29b, db9aabf, 19e6ee1, 3ebd4fb, 99fac5b
- 2026-11-21 10:03 | rev-1 | Checks: tsc and eslint clean, unit 483 pass, playwright 167 pass / 8 skipped. One earlier full run had 1 failure (name not captured; later runs passed): watch for a flake. Mockups (gitignored): design/mockups/icons-and-rail.html, icons-sunrise-round2.html | -
- 2026-11-21 10:03 | rev-1 | rev-1 marked complete; merge as PR from branch rev/1-sun-icon pending | -
- 2026-11-21 10:09 | rev-2 | Theme colours: app/manifest.ts theme_color and app/layout.tsx viewport themeColor set to #0E6B5C (the icon's teal); manifest background_color left at #F6F1E9. Checks: tsc and eslint clean, unit 483 pass, playwright 167 pass / 8 skipped (the 8 skipped are screens.spec.ts capture tests). Branch rev/2-theme-colour, being merged as a PR | -
- 2026-12-06 --:-- | rev-1 | PR #46 (rev/1-sun-icon) merged to main; time not recorded | e5365f9
- 2026-12-06 --:-- | rev-2 | PR #47 (rev/2-theme-colour) merged to main; time not recorded | df518b3
- 2026-12-06 --:-- | rev-3 | User answers: "Planned" = not paid yet; entrance fees get a tick "count in planned budget" in the place sheet; food gets a dish list plus a service charge; flights grouped by date and route with one pick | -
- 2026-12-06 --:-- | rev-3 | Scout findings: expenses are editable (expense-sheet.tsx edit path) but have no status/planned flag (only categories.planned); flights and booked stays already count in Planned via useBudget (lib/queries/budget.ts) and plannedTotal (lib/calc.ts:72-78); attractions.price and food_places.price are in no total; confirm-gate text says confirmed places count, but budget.ts does not read them; flights have no leg/group/pick concept; Flights "Fares" total counts all non-Cancelled fares incl. Idea/Maybe; latest migration 34, next free 35 | -
- 2026-12-06 --:-- | rev-3 | Slice plan rows rev-3a, 3b, 3c added, awaiting approval (gate: plan and mockup) | -
- 2026-12-06 --:-- | rev-3 | User approved the rev-3 plan and mockup (mockup keeps the real boarding-pass look for flights); rev-3a in progress, 3b and 3c approved and waiting | -
- 2026-12-06 --:-- | rev-4 | User requested a presence indicator: avatars with a green dot for others currently in the trip (viewers included); name on hover/tap; under the trip card in the desktop rail, beside the trip chip on Home on phones; Supabase Realtime Presence (no table, no migration). Queued after rev-3, mockup first | -
- 2026-12-06 --:-- | rev-3a | Built, uncommitted on main (14 files): migration 35 expenses.status ('planned'|'paid', default 'paid', check, column grant); lib/calc.ts counts planned expenses (no source_table) in Planned, not Spent; ExpenseSheet Status switch (hidden and forced paid for flight/stay expenses); Planned chip in expense log; Status column in CSV and Excel. Checks: tsc and eslint clean, unit 488 pass, playwright 168 pass / 8 skipped; RLS status checks written but not run (Docker off). Fix attempts used: 2. Watch: e2e/itinerary.spec.ts lines 41 and 69 timed out once, then passed in three runs (possible hover flake) | -
- 2026-12-06 --:-- | rev-3a | Gate: waiting for user review; user to apply migration 35 to production first. Ledger row recorded | -
- 2026-12-06 --:-- | rev-3 | User asked for all of rev-3 in ONE slice: 3a, 3b and 3c built together, uncommitted on main (no migration for 3b or 3c) | -
- 2026-12-06 --:-- | rev-3b | Built: entrance fees and food with details.inBudget (tick "Count in planned budget"); food dishes [{name,qty,price}] and details.servicePct; estimatedTotal in lib/idea-details.ts; budget.ts adds ticked non-dropped places to Planned under Food & Drinks / Activities & Tickets. Not built from the mockup: tick on by default at Confirm; "Est." on the place card. Confirm-gate wording not changed | -
- 2026-12-06 --:-- | rev-3c | Built: flight groups by local date + from + to (Outbound/Transfer/Return when 2+ legs), layover pill between group leads, "Make this the pick" (pick = Planned, other Planned/Priced options -> Maybe); Fares total = Planned/Priced/Booked/Done. Boarding-pass look kept | -
- 2026-12-06 --:-- | rev-3 | Checks: tsc and eslint clean, unit 508 pass, playwright 170 pass / 8 skipped. Fix attempts: 3a used 2, 3c used 1 (test selectors). Not verified visually in a browser; RLS not run (Docker off) | -
- 2026-12-06 --:-- | rev-3 | Gate: rev-3 (a+b+c) built, waiting for user review; ledger row for rev-3 recorded | -
- 2026-12-06 --:-- | rev-3 | User confirmed migration 35 applied to production | -
- 2026-12-06 --:-- | rev-3 | PR #48 (rev/3-planned-and-flights) merged to main; rev-3 (a+b+c) complete (branch commit c1d48a4) | 6d58dd2
- 2026-12-06 --:-- | rev-4 | Active slice: presence avatars, mockup stage (scout identity and Realtime wiring, then Light + Night mockup for approval); no gate yet | -
- 2026-12-06 --:-- | rev-4 | User chose the members-only (private channel) option after the mockup (design/mockups/rev4-presence.html, gitignored). Reason: Realtime Presence is channel-level and no realtime.messages policies existed, so anyone with the anon key who knew a trip id could watch who is online | -
- 2026-12-06 --:-- | rev-4 | Built, uncommitted on main: migration 36 (public.can_use_presence, realtime.messages policies for presence:<tripId> when that table exists); lib/presence.ts, lib/presence-store.ts, components/presence/ (presence-sync mounted by RealtimeSync; tracks only the display name; initials avatars), app-shell rail and Home chip. Not built: Google photo (avatar_url not exposed to the app), custom tooltip (native title used). Checks: tsc and eslint clean, unit 522 pass, playwright 173 pass / 8 skipped. Fix attempts used: 1 (lint). RLS checks written, not run (Docker off) | -
- 2026-12-06 --:-- | rev-4 | Gate: rev-4 built, waiting for user review; user to apply migration 36 first. Ledger row not recorded: the script had no 'rev-4' mark and printed all-time totals | -

## 4. Open questions
<!-- - [ ] Q1: ...   resolved: - [x] Q1: ... -> answer -->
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
- Optional archived-trips RLS migration (not started; RLS refuses edits on archived trips; archived read-only is app-only today). Next free migration number is 37 (36 is presence)
- rev-4 presence: real Supabase private-channel behaviour untested (fake only); RLS checks and check:real-build not run (Docker off)
- rev-3 screens not yet seen in a browser by Claude: Spend Planned/Paid, place tick and dishes, flight groups
- e2e/itinerary.spec.ts "Add after Lake walk" hover test flaked once (timed out, then passed)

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
| rev-4 | Presence avatars: avatar with a green dot for each other person currently in the trip (viewers included; initials or Google photo; name on hover/tap). Desktop: under the trip card in the rail; phones: next to the trip chip on Home. Supabase Realtime Presence (no table, no migration). Mockup first: Light + Night, 44px targets, no emoji | rev-3 | queued after rev-3; mockup needs approval before coding | built, awaiting approval (migration 36 to apply by user; Docker checks not run) | main, uncommitted (planned branch rev/4-presence) |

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
