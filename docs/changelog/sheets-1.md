# sheets-1: Every sheet has the Ticket look and slow, smooth movement (open, close, view to edit, question on top, tick, shake); one speed number

_2026-12-30 13:49_

Pick (2026-12-30): **Ticket** look, **Smooth** motion, **Slow** speed. Mockup: `design/mockups/sheets-overhaul.html`.

- **Look** (`app/sheets.css`): dark stub with an amber line saying which part of the trip it is (`eyebrow`), perforation and notches, panels for each group, filled fields, ink sliding pill, wide main button. Same in Night and Light.
- **Movement** (`components/ui/sheet-motion.ts`): slide in, content follows, slide out, a view changes over to its edit form in place (`over` when the view stays open under it), a sheet steps back under a question, shake on a mistake, tick on a save.
- **Speed:** one number, `--sheet-speed` in `app/sheets.css` (4 = the pick, 1 = quick). Tick, shake and pill keep their own short length. Touching or typing in a moving sheet hurries it.
- **Closing** plays on a leftover copy ("ghost": inert, hidden from screen readers), so the page works at once.
- **Sheet API:** `eyebrow`, `over`; expense, commute/rest and traveler forms are now side panels on a computer; Add expense starts with the amount.
- Edit forms are mounted, closed, behind an open view (Itinerary, Stays): React delays the first showing of a lazy part by 300 ms.
- Reduced motion: no movement at all. Playwright runs with reduced motion by default; `e2e/sheet-motion.spec.ts` turns it on.
- No database change.
