# PROJECT_STATE

<!-- Single source of truth. Written only by haiku-logger. Everything above END SUMMARY must stay short (about 80 lines): Sonnet and /where-am-i read only that part. -->

## 1. What we're building
trip-planner is an existing, deployed Next.js 16 + Supabase (Singapore) + Google Maps trip planning app (scratch-first: drafts/voting, itinerary with map, flights as boarding passes, stays as booked hotel ideas, spend with splits and payment details, offline read-only mode, read-only share link, weather, ICS/JSON backups). Full handover is in CLAUDE.md. Current work: multiple trips per person (issue #43).

## 2. Current phase & active slice
- **Phase:** 3 Revisions (adopted; build phase complete, all work merged to main)
- **Active slice / milestone:** expense row click (branch fix/expense-row-click). Last finished: PR #50 (fix/presence-rls-check: presence RLS check order fix plus test-only fix to e2e/multi-trip.spec.ts) merged to main at 0b52849 (branch commit 3520dbe, all 6 CI jobs green). rev-4 merged as PR #49 (9567c6e, merge 53ee806). Rev-3 complete and merged (PR #48, c1d48a4, merge 6d58dd2). Issue #43 complete (PR #44 19e6ee1, PR #45 99fac5b)
- **Gate:** none
- **Next action:** open the PR for fix/expense-row-click; watch CI; merge only when all jobs are green (report any failure to the user first)
- **User to-do now:** (1) look at the rev-3 screens (Spend Planned/Paid, place tick and dishes, flight groups) and the presence avatars with two accounts in a browser; (2) optionally run `npx supabase start`, then `npm run check:rls` and `npm run check:real-build` locally; (3) decide whether to look at the 2 npm audit findings
- **Working tree:** expense fix on fix/expense-row-click (components/spend/expense-log.tsx, e2e/planned-budget.spec.ts); branch fix/presence-rls-check still exists (PR #50 merged)

## 3. Execution log
<!-- newest last: - YYYY-MM-DD HH:MM | phase/slice | what happened or was decided | sha -->
- 2026-11-19 to 2026-12-06 | Phase 1 to rev-4 build | Merged summary of 15 earlier entries: project adopted (phase 3); #43 slices 2 to 6 built and merged (PR #44, #45; migrations 23 to 34 applied to production); rev-1 sun icon (PR #46) and rev-2 theme colour (PR #47) merged; rev-3 answers and approved plan; rev-3a planned expenses (migration 35, applied by user) and rev-3b entrance fees and food built; rev-3c flight groups built, rev-3 merged (PR #48); rev-4 presence mockup approved (members-only channel) and built | 426d29b, db9aabf, 19e6ee1, 3ebd4fb, 99fac5b, e5365f9, df518b3, c1d48a4, 6d58dd2
- 2026-12-06 --:-- | rev-4 | Gate: rev-4 built, waiting for user review; user to apply migration 36 first. Ledger row not recorded: the script had no 'rev-4' mark and printed all-time totals | -
- 2026-12-06 --:-- | rev-4 | User confirmed migration 36 applied to production | -
- 2026-12-06 --:-- | rev-4 | PR #49 (rev/4-presence) merged to main; rev-4 complete (fast-forward from 6d58dd2) | 53ee806 (branch commit 9567c6e)
- 2026-12-06 --:-- | rev-4 | CI job "Database access rules (local Supabase)" failed on PR #49 (run 47657770424). haiku-git merged anyway because that job is non-blocking per CLAUDE.md; the user was not asked. Cause: the presence live check in scripts/rls-check.ts ran after the invite link was replaced (which removes the viewer); the database function is fine. Earlier runs (#44 to #48) passed | -
- 2026-12-06 --:-- | rev-4 fix | Fix: presence block moved before regenerate_invite in scripts/rls-check.ts on branch fix/presence-rls-check; PR pending; CI must pass before merge; local check:rls not run (Docker off) | -
- 2026-12-06 --:-- | process | Rule from now on: haiku-git must not merge a PR when any CI job failed; report it to the user first | -
- 2026-12-07 --:-- | rev-4 fix | PR #50 CI: "Database access rules (local Supabase)" now passes (confirms the check-order fix); "Browser tests (fake Supabase)" failed on e2e/multi-trip.spec.ts:85 | c228ddc
- 2026-12-07 --:-- | rev-4 fix | Bisect (repeat-each=10, workers=1, 90 runs each): 6d58dd2 2 failed, df518b3 1 failed, current 3 failed. The test was flaky before rev-3/rev-4 (not a regression). Likely cause: leaving the page while TripShell's effect re-writes the tp-last-trip cookie, which can land after ?latest clears it | -
- 2026-12-07 --:-- | rev-4 fix | Fix (test-only, added to PR #50): e2e/multi-trip.spec.ts waits for the trip to finish opening before leaving the page; 20/20 serial passes afterwards | -
- 2026-12-07 --:-- | rev-4 fix | Other flakes seen once each, not reproducible in 15 serial repeats: e2e/itinerary.spec.ts 'Add after Lake walk', e2e/links-photos-map.spec.ts:388 'a day may end on a commute' (both on Backlog as watch items) | -
- 2026-12-07 --:-- | process | Incident: a Runner bisect using git worktrees with a node_modules junction deleted files in the real node_modules (@dnd-kit, @floating-ui, @hookform); repaired with `npm ci` (lockfile unchanged, git clean). Rule: never use junctions or worktrees sharing node_modules, never Remove-Item under node_modules; bisect by checking out commits in the main tree | -
- 2026-12-07 --:-- | rev-4 fix | `npm ci` reported 2 npm audit vulnerabilities (1 high, 1 critical); not investigated (on Backlog) | -
- 2026-12-06 --:-- | rev-4 fix | PR #50 merged to main on the user's request (all 6 CI jobs green on 3520dbe); rev-4 presence fix complete | 0b52849
- 2026-12-07 --:-- | expense row click | User could not edit expenses on desktop: only the description text opened Edit expense. Fix in components/spend/expense-log.tsx: the desktop table row opens the edit sheet for editors (clicks on buttons/links in the row are ignored); description stays the keyboard button; hover highlight and pointer cursor for editors only; viewers unchanged | -
- 2026-12-07 --:-- | expense row click | Two e2e tests in e2e/planned-budget.spec.ts (owner opens the sheet, viewer does not). Checks: lint clean, unit 522 pass, Playwright 175 pass / 8 skipped; tsc exit code not captured (the Playwright build type-checks) | -
- 2026-12-07 --:-- | expense row click | Branch fix/expense-row-click: PR to be opened; merge only if all CI jobs are green | -
- 2026-12-07 --:-- | process | Branch fix/presence-rls-check still exists after PR #50 (merged, not deleted) | -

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
- Optional archived-trips RLS migration (not started; RLS refuses edits on archived trips; archived read-only is app-only today). Next free migration number is 37 (36 is presence, applied by the user)
- rev-4 presence: real Supabase private-channel behaviour untested (fake only); RLS checks and check:real-build not run locally (Docker off); CI RLS job failed on PR #49, now passes on PR #50
- npm audit: `npm ci` reported 2 vulnerabilities (1 high, 1 critical); not investigated
- Flaky e2e watch items (seen once each, not reproducible in 15 serial repeats): e2e/itinerary.spec.ts 'Add after Lake walk'; e2e/links-photos-map.spec.ts:388 'a day may end on a commute'. e2e/multi-trip.spec.ts:85 was flaky before rev-3/rev-4 (fixed in PR #50)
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
| rev-4 | Presence avatars: avatar with a green dot for each other person currently in the trip (viewers included; initials or Google photo; name on hover/tap). Desktop: under the trip card in the rail; phones: next to the trip chip on Home. Supabase Realtime Presence (no table, no migration). Mockup first: Light + Night, 44px targets, no emoji | rev-3 | queued after rev-3; mockup needs approval before coding | complete, merged (PR #49, 9567c6e; merge 53ee806); RLS check order fix merged in PR #50 | rev/4-presence |
| rev-4 fix | Presence RLS check: move the presence block before regenerate_invite in scripts/rls-check.ts (CI job "Database access rules" failed on PR #49 because the invite link was replaced first) | rev-4 | one at a time | complete, merged (PR #50, 0b52849; branch commit 3520dbe) | fix/presence-rls-check |
| expense row click | Desktop expense row opens the edit sheet for editors (components/spend/expense-log.tsx); two e2e tests in e2e/planned-budget.spec.ts | none | one at a time | in progress: PR to open, merge only when all CI jobs are green | fix/expense-row-click |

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
