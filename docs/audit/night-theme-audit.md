# Night theme audit (and the rest of the second pass)

Audit date 2026-12-16. Method: the app run against the fake backend with its made-up demo trip, Night theme (`.dark` class,
`prefers-color-scheme: dark`), at 1280 px (desktop) and 390 px (phone). Checks were computed in the browser, then confirmed by eye on
screenshots. Nothing was run against real data and nothing was changed.

## What was measured

- **Text contrast (WCAG 2.x, 4.5:1 normal text, 3:1 large):** every visible text node and input placeholder on 12 routes (Home,
  Itinerary, Places, Places food filter, Stays, Flights, Spend, Pack, Settings and its three other tabs) and 12 open sheets and menus
  (Add expense, Edit expense, Add place, Place view, Add flight, Edit flight, Stay add menu, Stay view, Activity view, Itinerary add
  menu, Home Add menu, Traveler edit), desktop and phone: 100 to 1,090 text nodes per screen.
  **Result: 0 failures.** The checker was proven by a planted unreadable element, which it flagged on every screen.
  Limits: text over a gradient or photo is measured against its base colour only; the demo data has no photos.
- **Non-text contrast (3:1):** SVG chart text, form-field borders, icon-only buttons, keyboard focus ring.
- **Keyboard:** Tab and Escape in an open sheet, desktop and phone.
- **Also seen by eye in Night:** Flights, Add flight, Place view, Stay view, Activity view, Itinerary, Home, Spend, Stays.

## Findings

1. **Form-field borders are about 1.9:1 in Night (the standard asks for 3:1).** Every text field, dropdown and text area: Settings,
   Add expense, Add place, Add flight, the Spend and Pack filters. The border token `--line-strong` (#3c524b) on the card colour
   (#16231f) is 1.93:1. **Light is worse (1.53:1)**, so this is the design system's soft-outline style, not a Night-only bug.
   Fields are still visible, but an empty field is faint. A new field-only token avoids changing every other outline (chips, buttons;
   `line-strong` is used in 29 places): Night `#5f7b72` is 3.53:1 on cards and 3.13:1 on the field fill; Light `#7a918a` is 3.36:1 on
   white. Needs a mockup (it makes every field look firmer). Effort S, impact medium.
2. **The Places sort control (“Most votes”) has no visible boundary** (borderless by design; the icon and chevron carry it). The
   read-only Invite link field is 1.37:1. Low.
3. **Keyboard focus is not looked after in sheets.** On desktop, focus stays inside an open sheet, but when it closes focus drops to the
   page instead of returning to the button that opened it. On phone-sized sheets, Tab walks out of the sheet into the bottom navigation
   behind it, and focus also drops to the page on close. Both themes. Effort S to M, impact medium for keyboard users.
4. **The activity sheet and the map day pills can show a different date from the list.** The list header derives the date from the day
   number and the trip start; `stop-view.tsx:139` and `itinerary.tsx:340` show the stored `on_date`. In the demo trip the list says
   "Day 0 · Mon 15 Jun" and the sheet says "Thu 18 Jun". Same root cause as the export and share-link finding in
   `docs/audit/duplicate-facts.md`; fix: derive the date from day and trip start (`dateForDay(trip.start_date, day) ?? on_date`)
   everywhere. Effort S, impact medium (wrong dates on screen).
5. **Small text and tap targets (phone, both themes):** the Home chart's axis labels (20K to 80K) are 11px; the five “Getting ready”
   rows on Home are 34px tall; the “All” link next to Reminders is 17px wide; the Pack “Hide packed” checkbox is 20px. Effort S.
6. **Duplicated headings:** Flights shows “Flights” as the page title and again as the card title (both themes). Low.

## Checked and fine

Text contrast everywhere (finding list above is non-text only); the keyboard focus ring itself (teal on dark, clearly visible; an
automated 1.86:1 reading on the “All 20” chip was a false alarm: the ring sits outside the chip, on the dark page, not on the chip's
light fill); no unnamed buttons, links or fields on any screen; no animations run with reduced motion on; every sheet opens and
closes with Escape; the Night colours of chips, status pills, boarding pass, sheets, tab bar and the Itinerary hero.

## Still not covered

A real phone; photos in Night (the demo has none); the Google map in Night (needs a key); long-text states in Night (captured in
Light only, not viewed).
