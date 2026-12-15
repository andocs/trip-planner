# Duplicate facts: the same thing stored in two places

Audit date 2026-12-15 (playbook section 2A). Report only: nothing here was changed. Everything below was read in the code
this session; nothing was run against a real database.

## 1. Itinerary dates: `on_date` goes stale when the trip start changes (real gap)

- The day number is the source of truth. The app and the calendar export derive a stop's date from `day` plus the trip's
  `start_date` (`dateForDay`, `lib/ics.ts:92`, `lib/itinerary.ts`).
- `on_date` is a stored copy, written when a stop is saved or moved (`lib/itinerary.ts`, `lib/queries/itinerary.ts`).
- **Nothing rewrites `on_date` when the trip's start date is changed** (Settings > Trip, `components/settings/trip-form.tsx`):
  no code path and no migration trigger (checked: `on_date` appears only in migrations 1, 30 and 31).
- Two outputs read the stored copy, not the derived date:
  - the Excel export, `lib/export.ts:128` (Itinerary sheet, "Date" column);
  - the read-only share link, `shared_trip()` in migration 30 (`'on_date', i.on_date`), shown through `lib/share.ts:62`.
- Effect: move the trip start by a week, and the Itinerary and the .ics file move with it, while the Excel export and the
  share link keep the old dates.
- Options (a decision for the owner): (1) derive the date in the export and in `shared_trip()` from `day` and the trip start,
  and leave `on_date` as a fallback; (2) when the start date is saved, rewrite `on_date` for every stop (needs SQL shown first,
  per the standing rules). Option 1 needs no backfill. Recommended: 1, plus a test that changes the start date.

## 2. A booking's price and the expense logged from it (partly by design)

- A booked flight or stay can be logged as an expense (`components/plan/log-expense.tsx`); the expense gets
  `source_table` / `source_id` and a copy of the amount (`flights.fare` or the stay's `total`) taken at that moment.
- Nothing updates the expense when the fare or total is edited afterwards (the only code reading the link is the log button
  and `lib/calc.ts`, which uses it to avoid counting the price twice in the planned budget).
- So the Planned figure follows the booking until it is logged, then the expense wins; if the fare changes after logging,
  Spend and the flight card disagree until the expense is edited by hand.
- Mitigation that exists: the planned total never counts both (`isPlannedExpense`, `lib/calc.ts:29`).
- Option: when a booking's price changes and a linked expense exists, say so on save ("The logged expense still says X.
  Update it?"). Not a data fix, a prompt.

## 3. Activity details copy the place's details (deliberate)

- An activity linked to a place keeps its own `details.place` (a copy), and edits are not written back to the board idea
  (Phase 9 decision in CLAUDE.md). A later change to the idea therefore does not reach the activity. This is the chosen
  behaviour, so no change is proposed.

## Not duplicates

- `flights.has_ref` and the owner-only `flight_refs` row: by design (viewers learn that a reference exists, not what it is).
- `place_refs` coordinates next to an idea: a 30-day cache with its own timestamp (`COORD_DAYS`).
- `hotel_ideas.decision` and `stay_status`: two different questions (is the idea chosen, is the booking made); migration 31.
