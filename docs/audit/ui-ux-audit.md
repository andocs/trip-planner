# UI/UX audit (playbook sections 2B to 2E)

Audit date 2026-12-15. Method: the app run against the fake backend with its made-up demo trip (Light theme), full-page
screenshots at 390 px (phone) and 1280 px (desktop), read by eye. Nothing was run against real data and nothing was changed.

**Seen:** Home, Spend, Places, Stays (desktop); Home, Settings, Itinerary and Flights (phone).
**Not seen:** Night theme; empty, error, long-text and many-items states; offline; motion; keyboard focus; Pack and Flights on
desktop; Itinerary on desktop; the sheets and pop-ups.

## Findings (ranked)

1. **Two add controls compete, and one floats over content (Home, Spend, Places; desktop).** The top-right "Add idea (N)" and the
   floating coral "Add" (Home, Spend) or "Add idea" (Places) button do different things under similar names, and the floating one
   covers text at the bottom right (Home: the last reminder; Spend: the Activities & Tickets row). Playbook C: one clear primary action.
   Effort S to M. Needs a mockup (which control stays, what the other becomes).
2. **Spend expense table wastes width (desktop).** The Description column is narrow, so "Thang Long Water Puppet Show tickets (2)"
   wraps to five lines while Date and Category have spare room. Playbook C: dense lists need a stable row layout. Effort S.
3. **Stays card price block misaligns (desktop, three columns).** "PHP 10,972.05 / night" and "total PHP 21,944.10" wrap onto
   different lines and sit at different heights. Effort S.
4. **Stays and Places cards: the empty photo area dominates.** With no photo, the placeholder takes about half of each card, so few
   cards fit on a screen. Places cards also show "0 0 0 0" vote counts and "Price not set" on every card (noise, playbook C). Effort S to M.
5. **Places filter row overflows at 1280 px.** The category chips are cut off at the right with a fade, and the sort control touches the
   edge, so the last category is not reachable without scrolling the row. Effort S.
6. **Settings is one long column (phone, about 11 sections).** Set-once choices (theme, time zone, budget categories) sit among
   frequently used tools (export, backup, invite link, new trip), with no way to jump between sections; "Start a new trip" is next to
   the exports. Playbook B (set-once choices). Effort M. Needs a mockup.
7. **Phone Home is a long scroll (about 8 cards).** The first screen is fine (trip, four totals, reminders); charts and "Getting ready"
   are far down. Not a defect; listed as the place to look first if a hero or tabs are wanted. Effort M, low priority.

## Not findings (checked and fine)

Hierarchy on Spend (totals first, progress bars, breakdown below), 44 px tap targets after rev-7, 12 px minimum text, consistent
colour for planned (blue) and spent (green/teal), tab bar and sidebar, error and loading states after rev-6.

## Still to audit before this list is complete

Night theme on every screen; the sheets (add place, activity, expense, flight); empty and many-item states; keyboard and focus;
reduced motion; a real phone. These need a second pass.

## Second pass (same date): Night theme, empty states, add sheets, keyboard focus

**Seen:** Night on Places and Itinerary (desktop); empty Spend and Places (phone); Add expense and Add place sheets (phone);
keyboard focus on Places (desktop). **Not seen:** the Add flight sheet (captured, not viewed), the activity and stay sheets,
many-item states, reduced motion, Night on Home, Spend, Stays and Flights (captured, not viewed), a real phone.

8. **Currency select is clipped in the Add place sheet (phone).** It shows "PH" cut off in the three-column Price row. Effort S.
9. **"Confirmed 0" wraps onto two lines (phone, empty Places)** while Draft and Dropped stay on one, so the tab row looks uneven. Effort S.
10. **Empty Spend repeats "Set a total budget in Settings." twice (phone),** once under each progress bar. Effort S.
11. **Empty screens offer three add controls at once (phone Places, Spend):** the filter-row "+ Add", the floating "+" and the big
    call-to-action. Part of finding 1. The empty-state copy itself is good ("Throw ideas at the board", "Add the first expense").
12. **Night Itinerary: the "Map unavailable here. Search still works." pill is almost invisible** on the dark hero (very low
    contrast). It only shows when there is no map key, so it is demo-only today. Effort S.
13. **Add expense sheet: a group titled "Amount" contains a field labelled "Amount"** (repeated word). Minor, effort S.

**Checked and fine:** Night theme contrast and colour use on Places and Itinerary; the empty-state wording; sheet layout (grouped
sections, Keep adding, Cancel and the primary button); the keyboard focus ring (a thick teal outline, clearly visible on the
sidebar). app-shell.tsx has two matches for skip-link wording, which I did not read, so a skip link probably exists.
