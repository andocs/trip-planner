/** Names and descriptions for the Settings chooser only, so other screens never download them. */
export const LOOK_CATALOG: Record<string, { title: string; parts: Record<string, { label: string; options: [id: string, name: string, description: string][] }> }> = {
 "home": {
  "title": "Home",
  "parts": {
   "hero": {
    "label": "Hero",
    "options": [
     [
      "current",
      "Current",
      "Today's design."
     ],
     [
      "stage",
      "Stage",
      "One wide stage: map, route, title; countdown and next flight on a board docked at the bottom."
     ],
     [
      "band",
      "Band",
      "A departure board across the top that melts into the map."
     ],
     [
      "postcard",
      "Postcard",
      "A paper frame; the countdown is a postage stamp."
     ],
     [
      "pass",
      "Boarding Pass",
      "The whole hero is one boarding pass; the board is its tear-off stub with notches."
     ],
     [
      "split",
      "Split Panel",
      "A colour panel holds the trip and countdown; the map sits across a diagonal."
     ],
     [
      "poster",
      "Poster",
      "A huge title over the map; the countdown as giant flaps."
     ],
     [
      "timeline",
      "Day Ribbon",
      "The trip as a ribbon of days with today marked, above the board."
     ],
     [
      "hud",
      "Cockpit HUD",
      "A dark read-out with corner brackets, a grid and a cyan route."
     ]
    ]
   },
   "layout": {
    "label": "Layout",
    "options": [
     [
      "current",
      "Current",
      "Today's design."
     ],
     [
      "threeup",
      "Three-up",
      "Hero on top, cards in three columns."
     ],
     [
      "rail",
      "Right Rail",
      "A tall hero beside a rail of money and reminders. Best with Stage."
     ],
     [
      "fourup",
      "Four-up",
      "Hero on top, a denser four-column grid."
     ],
     [
      "overlap",
      "Overlap",
      "The money card floats over the hero's corner. Best with Stage."
     ],
     [
      "twoup",
      "Two-up",
      "Hero on top, two wide columns."
     ]
    ]
   },
   "money": {
    "label": "Money card",
    "options": [
     [
      "current",
      "Current Gradient",
      "The gradient card you chose: Left on top, three figures beneath."
     ],
     [
      "ring",
      "Ring",
      "A ring showing how much is used, with Left in the middle."
     ],
     [
      "board",
      "Flap Board",
      "Departure-board digits for every figure."
     ],
     [
      "stacked",
      "Stacked Bar",
      "One bar split into spent, planned and unplanned."
     ],
     [
      "receipt",
      "Receipt",
      "A paper receipt with dotted leaders."
     ],
     [
      "big",
      "Big Number",
      "An editorial giant figure with a segmented meter."
     ]
    ]
   },
   "reminders": {
    "label": "Reminders",
    "options": [
     [
      "current",
      "Current List",
      "Today's list."
     ],
     [
      "checklist",
      "Checklist",
      "Tick items off (click the circles)."
     ],
     [
      "notes",
      "Sticky Notes",
      "Four coloured notes, slightly tilted."
     ],
     [
      "chips",
      "Chips",
      "Compact pills; click one to read it in full."
     ],
     [
      "timeline",
      "Timeline",
      "A dotted timeline with when each one applies."
     ],
     [
      "ticker",
      "Ticker",
      "One reminder at a time with next and back."
     ]
    ]
   },
   "ready": {
    "label": "Getting ready",
    "options": [
     [
      "current",
      "Current Bars",
      "Today's progress bars."
     ],
     [
      "rings",
      "Rings",
      "A small ring per item."
     ],
     [
      "tiles",
      "Tiles",
      "Colour tiles with the fraction as the headline."
     ],
     [
      "gauge",
      "Gauge",
      "One overall gauge with the items listed beneath."
     ],
     [
      "dots",
      "Dot Rows",
      "One dot per thing to do."
     ],
     [
      "table",
      "Table",
      "A tidy table with slim bars."
     ]
    ]
   },
   "stops": {
    "label": "Stops",
    "options": [
     [
      "current",
      "Current List",
      "Today's list."
     ],
     [
      "stepper",
      "Stepper",
      "A horizontal route with numbered nodes."
     ],
     [
      "cards",
      "Cards",
      "A card per stop with the activity count as the headline."
     ],
     [
      "pills",
      "Pills",
      "The route as a chain of pills."
     ],
     [
      "spine",
      "Spine",
      "A vertical dotted line like the itinerary."
     ],
     [
      "stamps",
      "Passport Stamps",
      "Round stamps, slightly rotated."
     ]
    ]
   },
   "owes": {
    "label": "Who owes whom",
    "options": [
     [
      "current",
      "Current Row",
      "Today's row."
     ],
     [
      "settle",
      "Settle Card",
      "Avatars, the amount between them, and a Mark as settled button."
     ],
     [
      "balance",
      "Balance Bar",
      "A bar between the two people."
     ],
     [
      "receipt",
      "Receipt",
      "A one-line paper receipt."
     ],
     [
      "chip",
      "Chip",
      "A compact pill."
     ],
     [
      "pass",
      "Transfer Pass",
      "From, to and amount as a tiny boarding pass."
     ]
    ]
   }
  }
 },
 "itinerary": {
  "title": "Itinerary",
  "parts": {
   "dayhead": {
    "label": "Day header",
    "options": [
     [
      "current",
      "Current",
      "Today's day pill."
     ],
     [
      "gradient",
      "Gradient Pill",
      "The gradient day pill you liked."
     ],
     [
      "calendar",
      "Calendar Chip",
      "A little calendar page with the date, then the day and its hours."
     ],
     [
      "flap",
      "Flap Tile",
      "A departure-board tile with the day number in flap digits."
     ],
     [
      "meter",
      "Meter Pill",
      "A pill with a bar showing how full the day is."
     ],
     [
      "label",
      "Plain Label",
      "A quiet mono label between the rules."
     ],
     [
      "colour",
      "Day Colours",
      "Each day gets its own muted colour."
     ]
    ]
   },
   "marker": {
    "label": "Stop marker",
    "options": [
     [
      "current",
      "Current",
      "Today's numbered circle."
     ],
     [
      "colour",
      "Category Colour",
      "A circle in the stop's category colour."
     ],
     [
      "icon",
      "Category Icon",
      "A tinted circle with a category icon instead of the number."
     ],
     [
      "squircle",
      "Squircle",
      "A soft rounded square."
     ],
     [
      "dot",
      "Small Dot",
      "A quiet dot on the line; the time carries the order."
     ],
     [
      "board",
      "Board Tile",
      "A dark tile with an amber mono number."
     ]
    ]
   },
   "card": {
    "label": "Stop card",
    "options": [
     [
      "current",
      "Current",
      "Today's card."
     ],
     [
      "strip",
      "Time Strip",
      "One line: start, end and duration."
     ],
     [
      "ticket",
      "Ticket",
      "A departure-board time block with a tear-off edge, then the details."
     ],
     [
      "bar",
      "Time Bar",
      "Where the stop sits in the day, drawn as a bar."
     ],
     [
      "chips",
      "Chip Row",
      "Time, duration and category as three chips."
     ],
     [
      "tile",
      "Photo Tile",
      "A big tinted tile with the category icon and the time."
     ]
    ]
   },
   "toolbar": {
    "label": "Progress and actions",
    "options": [
     [
      "current",
      "Current",
      "Today's counter with Reorder and Add."
     ],
     [
      "bar",
      "Progress Bar",
      "A full progress bar with the count and percentage."
     ],
     [
      "ring",
      "Ring",
      "A progress ring with the counts beside it."
     ],
     [
      "tiles",
      "Stat Tiles",
      "Done, days planned and stops not on the map."
     ],
     [
      "sticky",
      "Sticky Bar",
      "One line that stays on screen while you scroll."
     ],
     [
      "line",
      "Quiet Line",
      "A single muted line."
     ]
    ]
   }
  }
 },
 "places": {
  "title": "Places",
  "parts": {
   "header": {
    "label": "Header and tabs",
    "options": [
     [
      "current",
      "Current",
      "Today's title, Board / Discover tabs and Add idea."
     ],
     [
      "text",
      "Text Tabs",
      "Underlined text tabs beside the title (the one you liked)."
     ],
     [
      "pill",
      "Segmented Pill",
      "A compact pill beside the title."
     ],
     [
      "banner",
      "Gradient Banner",
      "A banner with the title and a summary line; the tabs overlap its edge."
     ],
     [
      "centered",
      "Centered",
      "A centred title and tabs, Add idea in the corner."
     ],
     [
      "sticky",
      "Sticky",
      "Title, tabs and Add idea in one bar that stays on screen."
     ]
    ]
   },
   "filters": {
    "label": "Filters",
    "options": [
     [
      "current",
      "Current",
      "Today's three rows of pills."
     ],
     [
      "toolbar",
      "Single Toolbar",
      "A small switch, dot filters and sort on one row (the one you liked)."
     ],
     [
      "chips",
      "Count Chips",
      "Large tinted type chips with counts; status as underline tabs."
     ],
     [
      "side",
      "Side Panel",
      "Filters in a panel to the left of the cards."
     ],
     [
      "dropdown",
      "Dropdowns",
      "Three compact dropdowns: show, type, sort."
     ],
     [
      "sticky",
      "Sticky Bar",
      "The single toolbar, kept on screen while you scroll."
     ]
    ]
   },
   "layout": {
    "label": "Layout",
    "options": [
     [
      "current",
      "Three-up",
      "Today's three columns."
     ],
     [
      "twoup",
      "Two-up Large",
      "Two wide columns."
     ],
     [
      "fourup",
      "Four-up Compact",
      "Four smaller columns."
     ],
     [
      "mosaic",
      "Mosaic",
      "The first place is featured, double size."
     ],
     [
      "grouped",
      "Grouped",
      "Sections for Food and Sights with headings."
     ],
     [
      "list",
      "List",
      "One row per place (uses today's card)."
     ]
    ]
   },
   "card": {
    "label": "Place card",
    "options": [
     [
      "current",
      "Current",
      "Today's card with a tinted placeholder."
     ],
     [
      "postcard",
      "Postcard",
      "A paper postcard: photo, stamp with the price, postmark, ruled lines."
     ],
     [
      "stamp",
      "Postage Stamp",
      "A perforated stamp with the picture, name and value."
     ],
     [
      "polaroid",
      "Polaroid",
      "A taped instant photo, slightly tilted."
     ],
     [
      "poster",
      "Poster",
      "A tall full-bleed tile with the name over the picture."
     ],
     [
      "tag",
      "Luggage Tag",
      "A tag with a punched hole, destination and name."
     ]
    ]
   },
   "actions": {
    "label": "Actions",
    "options": [
     [
      "current",
      "Current",
      "Today's Vote, Add to itinerary and Confirm place buttons."
     ],
     [
      "soft",
      "Soft Buttons",
      "The three buttons, restyled: Add is filled, Confirm is a quiet link."
     ],
     [
      "icons",
      "Icon Bar",
      "Three round icon buttons with tooltips."
     ],
     [
      "menu",
      "Primary + Menu",
      "One main button and a menu for Vote and Confirm."
     ],
     [
      "hover",
      "Hover Reveal",
      "The actions slide up when you hover a card."
     ],
     [
      "thumb",
      "Thumb Toggle",
      "A floating thumb for voting; Add and Confirm underneath."
     ],
     [
      "split",
      "Split Button",
      "Add to itinerary with a dropdown arrow for the rest."
     ]
    ]
   }
  }
 },
 "stays": {
  "title": "Stays",
  "parts": {
   "header": {
    "label": "Page header",
    "options": [
     [
      "current",
      "Current",
      "Today's title; Add sits beside the summary."
     ],
     [
      "banner",
      "Gradient Banner",
      "A banner with the title, a summary line and the total as the big figure."
     ],
     [
      "count",
      "Title + Count",
      "The title with a count badge and Add."
     ],
     [
      "sticky",
      "Sticky",
      "A slim bar that stays on screen while you scroll."
     ],
     [
      "split",
      "Total Split",
      "Title on the left, the total on the right, then Add."
     ],
     [
      "fab",
      "Floating Add",
      "A plain title; Add becomes a floating button."
     ]
    ]
   },
   "summary": {
    "label": "Summary",
    "options": [
     [
      "current",
      "Current",
      "Today's three figures in one strip."
     ],
     [
      "tiles",
      "Tiles",
      "Three tiles with mini progress bars."
     ],
     [
      "rings",
      "Rings",
      "Rings for nights covered and stays booked, with the total at the right."
     ],
     [
      "big",
      "Big Total",
      "The total as a headline on a gradient card, with two pills."
     ],
     [
      "sentence",
      "Sentence",
      "One quiet line."
     ],
     [
      "board",
      "Flap Board",
      "Departure-board digits."
     ]
    ]
   },
   "coverage": {
    "label": "Nights coverage (new)",
    "options": [
     [
      "current",
      "Off",
      "Not on the page today."
     ],
     [
      "segments",
      "Segment Bar",
      "One cell per night, filled where a stay covers it."
     ],
     [
      "gantt",
      "Stay Timeline",
      "A bar per stay across the trip dates."
     ],
     [
      "days",
      "Day Strip",
      "Every trip day with a bed where you have a stay."
     ],
     [
      "gaps",
      "Still to Find",
      "Only the nights without a stay, as chips to act on."
     ]
    ]
   },
   "card": {
    "label": "Stay card",
    "options": [
     [
      "current",
      "Current",
      "Today's card with a tinted placeholder."
     ],
     [
      "pass",
      "Stay Pass",
      "A vertical boarding pass: check-in, a dotted line with the nights, check-out, and a dark price stub."
     ],
     [
      "key",
      "Key Card",
      "A hotel key card with a magnetic stripe."
     ],
     [
      "tiles",
      "Date Tiles",
      "Two calendar tiles with the nights between them."
     ],
     [
      "receipt",
      "Receipt",
      "A paper booking receipt with dotted leaders and a total."
     ],
     [
      "photo",
      "Photo Overlay",
      "A tall tile with the name over the picture."
     ]
    ]
   },
   "status": {
    "label": "Status",
    "options": [
     [
      "current",
      "Current",
      "Today's Planned pill with a chevron."
     ],
     [
      "tracker",
      "Tracker",
      "Planned, Booked, Done as three steps with the current one marked."
     ],
     [
      "dot",
      "Dot + Label",
      "A coloured dot and the word."
     ],
     [
      "chip",
      "Tinted Chip",
      "A chip with a check."
     ],
     [
      "stamp",
      "Stamp",
      "A rotated rubber stamp."
     ]
    ]
   },
   "layout": {
    "label": "Layout",
    "options": [
     [
      "current",
      "Three-up",
      "Today's three columns."
     ],
     [
      "twoup",
      "Two-up Large",
      "Two wide columns."
     ],
     [
      "fourup",
      "Four-up Compact",
      "Four smaller columns."
     ],
     [
      "mosaic",
      "Mosaic",
      "The first stay is featured, double size."
     ],
     [
      "city",
      "By City",
      "Sections for Hanoi, Sapa and Ninh Binh."
     ],
     [
      "list",
      "List",
      "One row per stay (uses today's card)."
     ]
    ]
   }
  }
 },
 "flights": {
  "title": "Flights",
  "parts": {
   "header": {
    "label": "Page header",
    "options": [
     [
      "current",
      "Current",
      "Today's title, fares and Add."
     ],
     [
      "strip",
      "Summary Strip",
      "The route as a chain (MNL, HAN, MNL), the number of flights, fares and dates."
     ],
     [
      "banner",
      "Gradient Banner",
      "A banner with the route line and the fares as the big figure."
     ],
     [
      "tiles",
      "Totals Tiles",
      "Flights, fares total and route as three tiles."
     ],
     [
      "line",
      "Quiet Line",
      "One muted line."
     ],
     [
      "sticky",
      "Sticky",
      "A slim bar that stays on screen while you scroll."
     ]
    ]
   },
   "label": {
    "label": "Direction label",
    "options": [
     [
      "current",
      "Current",
      "Today's mono label, route and date."
     ],
     [
      "gradient",
      "Gradient Pill",
      "The gradient pill you liked on Outbound and Return."
     ],
     [
      "route",
      "Route Chip",
      "The airports as a chip, with direction and date."
     ],
     [
      "date",
      "Date Tile",
      "A little calendar tile, then the route."
     ],
     [
      "rule",
      "Rule Label",
      "A centred label between dotted rules."
     ],
     [
      "tag",
      "Solid Tag",
      "A dark tag with the direction, then the route."
     ]
    ]
   },
   "pass": {
    "label": "Boarding pass",
    "options": [
     [
      "current",
      "Current",
      "Today's pass."
     ],
     [
      "soft",
      "Soft Glow",
      "A soft glow on the pass and tinted tiles (liked)."
     ],
     [
      "route",
      "Route Glow",
      "Tinted codes and a glowing route line (liked)."
     ],
     [
      "board",
      "Board Stub",
      "A solid dark stub with amber figures (liked)."
     ],
     [
      "twotone",
      "Two-Tone",
      "The main part tinted, the stub neutral."
     ],
     [
      "airline",
      "Airline Colour",
      "Each airline gets its own muted colour."
     ],
     [
      "stamp",
      "Status Stamp",
      "The status becomes a rubber stamp."
     ]
    ]
   },
   "details": {
    "label": "Terminal, gate, seat",
    "options": [
     [
      "current",
      "Current",
      "Today's three tiles."
     ],
     [
      "chips",
      "Chips",
      "Three small chips."
     ],
     [
      "table",
      "Table",
      "A mono row with dotted dividers, like a pass."
     ],
     [
      "prompt",
      "Prompt",
      "One line that asks you to add them when none are set."
     ],
     [
      "flap",
      "Flap Cells",
      "Departure-board cells."
     ],
     [
      "inline",
      "Inline",
      "A single quiet line."
     ]
    ]
   },
   "transfers": {
    "label": "Transfers",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "legs",
      "Itinerary Legs",
      "A dotted line of legs with a mode icon and the price as a board tile."
     ],
     [
      "tickets",
      "Ticket Rows",
      "Each transfer as a small ticket: mode, route, price stub."
     ],
     [
      "network",
      "Route Network",
      "The cities as nodes with the transfers drawn between them."
     ],
     [
      "mode",
      "Grouped by Mode",
      "Bus, limousine and local, each with a count and a subtotal."
     ],
     [
      "board",
      "Cost Board",
      "A departure board of every transfer with its price and a total."
     ]
    ]
   }
  }
 },
 "spend": {
  "title": "Spend",
  "parts": {
   "layout": {
    "label": "Layout",
    "options": [
     [
      "current",
      "Current",
      "Expenses on the left; categories, balance and settle up on the right."
     ],
     [
      "threecol",
      "Three Columns",
      "Expenses, categories, then balance and settle up."
     ],
     [
      "stacked",
      "Stacked",
      "One column, everything in order."
     ],
     [
      "settlefirst",
      "Settle First",
      "Balance and settle up on top, then budget and expenses."
     ],
     [
      "tabs",
      "Tabs",
      "Expenses, Categories and Settle up behind tabs."
     ]
    ]
   },
   "header": {
    "label": "Page header",
    "options": [
     [
      "current",
      "Current",
      "Today's title and Add expense."
     ],
     [
      "banner",
      "Gradient Banner",
      "A banner with a summary line and what is left to spend."
     ],
     [
      "count",
      "Title + Count",
      "The title with the number of expenses."
     ],
     [
      "sticky",
      "Sticky",
      "A slim bar with what is left, kept on screen."
     ],
     [
      "split",
      "Spent and Left",
      "The title, then Spent and Left figures."
     ],
     [
      "fab",
      "Floating Add",
      "A plain title; Add expense is a floating button."
     ]
    ]
   },
   "budget": {
    "label": "Budget",
    "options": [
     [
      "current",
      "Current",
      "Today's four tiles and two bars."
     ],
     [
      "ring",
      "Ring",
      "A ring for how much is used, with Left in the middle."
     ],
     [
      "stack",
      "Stacked Bar",
      "One bar: spent, planned and not spent, not planned yet."
     ],
     [
      "big",
      "Big Left",
      "What is left as a headline on a gradient card."
     ],
     [
      "board",
      "Flap Board",
      "Departure-board digits."
     ],
     [
      "dials",
      "Dials",
      "Two gauges: how much of the budget is planned, how much is used."
     ]
    ]
   },
   "filters": {
    "label": "Filters",
    "options": [
     [
      "current",
      "Current",
      "Today's two dropdowns."
     ],
     [
      "chips",
      "Chips",
      "Category chips with counts, and payer chips."
     ],
     [
      "avatars",
      "Payer Avatars",
      "Tap a person to see what they paid, plus a category dropdown."
     ],
     [
      "pills",
      "Compact Pills",
      "Two slim pill dropdowns."
     ],
     [
      "sticky",
      "Sticky Chips",
      "The chips, kept on screen while you scroll."
     ]
    ]
   },
   "expenses": {
    "label": "Expenses",
    "options": [
     [
      "current",
      "Current",
      "Today's table."
     ],
     [
      "cards",
      "Cards",
      "A card per expense with a category icon and the payer."
     ],
     [
      "days",
      "By Day",
      "Grouped by date with a subtotal for each day."
     ],
     [
      "tape",
      "Receipt Tape",
      "A paper receipt with dotted leaders and a total."
     ],
     [
      "line",
      "Timeline",
      "A dotted timeline of dates and amounts."
     ],
     [
      "ledger",
      "Ledger",
      "A dense mono ledger with category dots."
     ]
    ]
   },
   "categories": {
    "label": "Categories",
    "options": [
     [
      "current",
      "Current",
      "Today's bars."
     ],
     [
      "rings",
      "Rings",
      "A ring per category."
     ],
     [
      "share",
      "Spend Share",
      "One bar showing where the spend went."
     ],
     [
      "tiles",
      "Tiles",
      "Tiles sized by what was planned, filled by what was spent."
     ],
     [
      "table",
      "Budget Table",
      "Planned, spent and left in a table."
     ],
     [
      "compact",
      "Compact Rows",
      "Slim rows with a thin bar."
     ]
    ]
   },
   "balance": {
    "label": "Your balance",
    "options": [
     [
      "current",
      "Current",
      "Today's card."
     ],
     [
      "big",
      "Big Number",
      "What you are owed as a headline."
     ],
     [
      "flow",
      "Avatars Flow",
      "Who owes whom, with the amount between them."
     ],
     [
      "bar",
      "Balance Bar",
      "A bar between the two people."
     ],
     [
      "rec",
      "Receipt",
      "A one-line paper receipt."
     ],
     [
      "chip",
      "Chip",
      "A compact pill."
     ]
    ]
   },
   "settle": {
    "label": "Settle up",
    "options": [
     [
      "current",
      "Current",
      "Today's table and transfer."
     ],
     [
      "pass",
      "Transfer Pass",
      "The transfer as a small boarding pass with the amount on the stub."
     ],
     [
      "cards",
      "Traveler Cards",
      "A card per traveler: paid, owes, balance."
     ],
     [
      "bars",
      "Paid vs Owes",
      "Bars comparing what each person paid and owes."
     ],
     [
      "steps",
      "Steps",
      "The transfers as steps with a Mark settled button."
     ],
     [
      "rec",
      "Receipt",
      "A paper receipt of who paid and the transfer."
     ]
    ]
   }
  }
 },
 "pack": {
  "title": "Pack",
  "parts": {
   "header": {
    "label": "Page header and tabs",
    "options": [
     [
      "current",
      "Current",
      "Today's title and a wide segmented switch."
     ],
     [
      "line",
      "Underline Tabs",
      "Text tabs beside the title."
     ],
     [
      "cards",
      "Tab Cards",
      "Three cards with an icon and the count for each screen."
     ],
     [
      "pill",
      "Compact Pill",
      "A slim pill beside the title."
     ],
     [
      "sticky",
      "Sticky Icons",
      "Title and icon tabs in a bar that stays on screen."
     ],
     [
      "icons",
      "Icon Tabs + Counts",
      "Rounded tabs with an icon and a count."
     ]
    ]
   },
   "progress": {
    "label": "Progress",
    "options": [
     [
      "current",
      "Current",
      "Today's counter and bar."
     ],
     [
      "ring",
      "Ring",
      "A ring with the percentage."
     ],
     [
      "seg",
      "Segments",
      "One segment per item."
     ],
     [
      "big",
      "Big Percent",
      "A big number on a gradient card."
     ],
     [
      "chips",
      "Section Chips",
      "Counts per section."
     ],
     [
      "board",
      "Flap Board",
      "Departure-board digits: done, of, to go."
     ]
    ]
   },
   "layout": {
    "label": "Layout",
    "options": [
     [
      "current",
      "Two Columns",
      "Today's two columns."
     ],
     [
      "onecol",
      "One Column",
      "Sections stacked."
     ],
     [
      "threeup",
      "Three Columns",
      "Sections in three columns."
     ],
     [
      "accordion",
      "Accordion",
      "Sections fold open and shut (uses the card look)."
     ],
     [
      "owner",
      "By Owner",
      "One column per person or Docs (uses the card look)."
     ]
    ]
   },
   "filters": {
    "label": "Filters",
    "options": [
     [
      "current",
      "Current",
      "Today's dropdown, Hide packed and Add."
     ],
     [
      "chips",
      "Owner Chips",
      "Chips for Everyone, Aq, Jam and Docs."
     ],
     [
      "avatars",
      "Avatars",
      "Tap a person."
     ],
     [
      "pills",
      "Compact Pills",
      "A slim dropdown pill."
     ],
     [
      "sticky",
      "Sticky Chips",
      "The chips, kept on screen."
     ]
    ]
   },
   "lists": {
    "label": "Packing lists",
    "options": [
     [
      "current",
      "Current",
      "Today's two sections."
     ],
     [
      "cards",
      "Cards",
      "A card per section with a ring; tick items."
     ],
     [
      "paper",
      "Paper List",
      "A cream checklist with ruled lines."
     ],
     [
      "chips",
      "Chip Grid",
      "Items as tappable chips."
     ],
     [
      "dense",
      "Dense Columns",
      "A borderless, two-column list."
     ],
     [
      "rings",
      "Big Rings",
      "Large section rings; pairs well with Accordion."
     ]
    ]
   },
   "gifts": {
    "label": "Pasalubong list",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "cards",
      "Gift Cards",
      "A card per person with the gifts as tags."
     ],
     [
      "tags",
      "Luggage Tags",
      "A tag per person with Mark bought."
     ],
     [
      "table",
      "Table",
      "For, gift and status."
     ],
     [
      "receipt",
      "Receipt",
      "A paper receipt of gifts to bring home."
     ],
     [
      "chips",
      "People Chips",
      "Tap a name to mark it bought."
     ]
    ]
   },
   "composer": {
    "label": "Add a reminder",
    "options": [
     [
      "current",
      "Current",
      "Today's input and button."
     ],
     [
      "pill",
      "Send Pill",
      "A rounded input with a send button inside."
     ],
     [
      "card",
      "Card + Suggestions",
      "A card with suggestion chips you can tap."
     ],
     [
      "bar",
      "Command Bar",
      "A quiet bar with an Enter hint."
     ],
     [
      "inline",
      "Inline Button",
      "A button that opens into an input."
     ]
    ]
   },
   "rlist": {
    "label": "Reminders list",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "notes",
      "Sticky Notes",
      "Tilted coloured notes."
     ],
     [
      "line",
      "Timeline",
      "A dotted timeline with when each applies."
     ],
     [
      "check",
      "Checklist",
      "Tick reminders off."
     ],
     [
      "cards",
      "Cards",
      "A card per reminder with an icon."
     ],
     [
      "tick",
      "Ticker",
      "One at a time with next and back."
     ]
    ]
   }
  }
 },
 "settings": {
  "title": "Settings",
  "parts": {
   "header": {
    "label": "Page header and tabs",
    "options": [
     [
      "current",
      "Current",
      "Today's wide segmented switch."
     ],
     [
      "line",
      "Underline Tabs",
      "Text tabs under the title."
     ],
     [
      "side",
      "Side Menu",
      "A menu on the left and the section on the right."
     ],
     [
      "tiles",
      "Icon Tiles",
      "Four tiles with an icon each."
     ],
     [
      "scroll",
      "Scroll Page",
      "Every section on one page with anchor chips."
     ],
     [
      "sticky",
      "Sticky Pills",
      "Icon pills that stay on screen."
     ]
    ]
   },
   "tripform": {
    "label": "Trip and money form",
    "options": [
     [
      "current",
      "Current",
      "Today's outlined fields."
     ],
     [
      "soft",
      "Soft Fields",
      "Filled fields with no outline."
     ],
     [
      "rows",
      "Label Rows",
      "The label on the left, the field on the right."
     ],
     [
      "underline",
      "Underline",
      "Fields with just a line beneath."
     ],
     [
      "compact",
      "Compact Grid",
      "Two columns of slim fields."
     ]
    ]
   },
   "dest": {
    "label": "Destinations",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "step",
      "Route Stepper",
      "Numbered stops along a dotted line."
     ],
     [
      "cards",
      "Night Cards",
      "A card per destination with the nights as the headline."
     ],
     [
      "line",
      "Timeline",
      "A vertical dotted timeline."
     ],
     [
      "bar",
      "Nights Bar",
      "One bar split by the nights in each place."
     ],
     [
      "chips",
      "Chips",
      "Compact chips with the nights."
     ]
    ]
   },
   "budgetcats": {
    "label": "Budget categories",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "share",
      "Allocation Bar",
      "One bar showing each category's share of the plan."
     ],
     [
      "tiles",
      "Tiles",
      "Tiles sized by planned amount."
     ],
     [
      "bars",
      "Bars",
      "Slim bars proportional to the amounts."
     ],
     [
      "donut",
      "Donut",
      "A donut with a legend."
     ],
     [
      "table",
      "Table",
      "A tidy two-column table."
     ]
    ]
   },
   "travelers": {
    "label": "Travelers",
    "options": [
     [
      "current",
      "Current",
      "Today's list."
     ],
     [
      "cards",
      "Cards",
      "A card per traveler with a large avatar."
     ],
     [
      "stack",
      "Avatar Stack",
      "Overlapping avatars and the names."
     ],
     [
      "chips",
      "Chips",
      "Compact chips."
     ],
     [
      "table",
      "Table",
      "Name and role."
     ]
    ]
   },
   "invite": {
    "label": "Invite link",
    "options": [
     [
      "current",
      "Current",
      "Today's card (copy shows a toast in the mockup)."
     ],
     [
      "field",
      "Copy Field",
      "A pill field with the Copy button inside."
     ],
     [
      "share",
      "Share Card",
      "A gradient card with a big Copy link."
     ],
     [
      "pass",
      "Invite Pass",
      "The link on a dark tear-off stub."
     ],
     [
      "row",
      "Compact Row",
      "One row: link, copy, new link."
     ]
    ]
   },
   "viewonly": {
    "label": "View-only link",
    "options": [
     [
      "current",
      "Current",
      "Today's card."
     ],
     [
      "switch",
      "Switch",
      "A switch that creates the link and shows it."
     ],
     [
      "lists",
      "Shown / Never Shown",
      "What a visitor sees and what is never shown."
     ],
     [
      "row",
      "Compact Row",
      "One row with a Create button."
     ]
    ]
   },
   "tools": {
    "label": "Trip tools",
    "options": [
     [
      "current",
      "Current",
      "Today's buttons."
     ],
     [
      "tiles",
      "Icon Tiles",
      "A grid of tiles."
     ],
     [
      "groups",
      "Grouped",
      "Export, Backup and Example groups."
     ],
     [
      "desc",
      "Description Cards",
      "A row per tool with its note."
     ],
     [
      "menu",
      "Menu Rows",
      "A quiet menu list."
     ]
    ]
   },
   "startover": {
    "label": "Start over",
    "options": [
     [
      "current",
      "Current",
      "Today's two buttons."
     ],
     [
      "danger",
      "Danger Zone",
      "A tinted card that warns before starting over."
     ],
     [
      "two",
      "Two Cards",
      "New trip and Start a new trip as two cards."
     ],
     [
      "quiet",
      "Quiet Links",
      "Two links on one line."
     ]
    ]
   },
   "theme": {
    "label": "Theme",
    "options": [
     [
      "current",
      "Current",
      "Today's segmented control."
     ],
     [
      "tiles",
      "Preview Tiles",
      "A small preview of each theme (click to switch)."
     ],
     [
      "icons",
      "Icon Segmented",
      "Sun, moon and screen icons."
     ],
     [
      "switch",
      "Switch",
      "A Light / Night switch."
     ],
     [
      "swatch",
      "Swatches",
      "Round colour swatches."
     ]
    ]
   },
   "account": {
    "label": "Account",
    "options": [
     [
      "current",
      "Current",
      "Today's card."
     ],
     [
      "card",
      "Profile Card",
      "An avatar, the email and a role chip."
     ],
     [
      "compact",
      "Compact",
      "One line."
     ],
     [
      "banner",
      "Banner",
      "A gradient banner."
     ]
    ]
   }
  }
 },
 "style": {
  "title": "Style",
  "parts": {
   "round": {
    "label": "Roundness",
    "options": [
     [
      "sharp",
      "Sharp",
      ""
     ],
     [
      "crisp",
      "Crisp",
      ""
     ],
     [
      "soft",
      "Soft",
      ""
     ],
     [
      "default",
      "As designed",
      ""
     ],
     [
      "extra",
      "Extra round",
      ""
     ]
    ]
   },
   "pills": {
    "label": "Pills",
    "options": [
     [
      "follow",
      "Follow roundness",
      ""
     ],
     [
      "round",
      "Always round",
      ""
     ]
    ]
   },
   "frame": {
    "label": "Postcard frame",
    "options": [
     [
      "clay",
      "Clay",
      ""
     ],
     [
      "sand",
      "Sand",
      ""
     ],
     [
      "slate",
      "Slate",
      ""
     ],
     [
      "teal",
      "Teal",
      ""
     ],
     [
      "cream",
      "Cream",
      ""
     ]
    ]
   }
  }
 }
};
