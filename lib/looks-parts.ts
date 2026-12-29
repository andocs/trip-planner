/**
 * Every part of the app whose look an account can choose, as [default, ...other option ids]. The default is the owner's own
 * pick (design/looks/owner-look-3.json) or, where there was none, today's design. "current" always means today's design.
 * Ids are stored in user_looks, so never rename one; names and descriptions live in looks-catalog.ts.
 */
export const LOOK_PARTS = {
  home: {
    hero: ["postcard","current","stage","band","pass","split","poster","timeline","hud"],
    layout: ["twoup","current","threeup","rail","fourup","overlap"],
    money: ["receipt","current","ring","board","stacked","big"],
    reminders: ["notes","current","checklist","chips","timeline","ticker"],
    ready: ["gauge","current","rings","tiles","dots","table"],
    stops: ["stamps","current","stepper","cards","pills","spine"],
    owes: ["receipt","current","settle","balance","chip","pass"],
  },
  itinerary: {
    dayhead: ["gradient","current","calendar","flap","meter","label","colour"],
    marker: ["colour","current","icon","squircle","dot","board"],
    card: ["tile","current","strip","ticket","bar","chips"],
    toolbar: ["bar","current","ring","tiles","sticky","line"],
  },
  places: {
    header: ["banner","current","text","pill","centered","sticky"],
    filters: ["chips","current","toolbar","side","dropdown","sticky"],
    layout: ["current","twoup","fourup","mosaic","grouped","list"],
    card: ["polaroid","current","postcard","stamp","poster","tag"],
    actions: ["current","soft","icons","menu","hover","thumb","split"],
  },
  stays: {
    header: ["banner","current","count","sticky","split","fab"],
    summary: ["tiles","current","rings","big","sentence","board"],
    coverage: ["days","current","segments","gantt","gaps"],
    card: ["photo","current","pass","key","tiles","receipt"],
    status: ["stamp","current","tracker","dot","chip"],
    layout: ["current","twoup","fourup","mosaic","city","list"],
  },
  flights: {
    header: ["strip","current","banner","tiles","line","sticky"],
    label: ["gradient","current","route","date","rule","tag"],
    pass: ["soft","current","route","board","twotone","airline","stamp"],
    details: ["chips","current","table","prompt","flap","inline"],
    transfers: ["tickets","current","legs","network","mode","board"],
  },
  spend: {
    layout: ["current","threecol","stacked","settlefirst","tabs"],
    header: ["banner","current","count","sticky","split","fab"],
    budget: ["current","ring","stack","big","board","dials"],
    filters: ["avatars","current","chips","pills","sticky"],
    expenses: ["cards","current","days","tape","line","ledger"],
    categories: ["share","current","rings","tiles","table","compact"],
    balance: ["big","current","flow","bar","rec","chip"],
    settle: ["bars","current","pass","cards","steps","rec"],
  },
  pack: {
    header: ["icons","current","line","cards","pill","sticky"],
    progress: ["big","current","ring","seg","chips","board"],
    layout: ["onecol","current","threeup","accordion","owner"],
    filters: ["avatars","current","chips","pills","sticky"],
    lists: ["dense","current","cards","paper","chips","rings"],
    gifts: ["current","cards","tags","table","receipt","chips"],
    composer: ["current","pill","card","bar","inline"],
    rlist: ["notes","current","line","check","cards","tick"],
  },
  settings: {
    header: ["side","current","line","tiles","scroll","sticky"],
    tripform: ["compact","current","soft","rows","underline"],
    dest: ["current","step","cards","line","bar","chips"],
    budgetcats: ["share","current","tiles","bars","donut","table"],
    travelers: ["current","cards","stack","chips","table"],
    invite: ["current","field","share","pass","row"],
    viewonly: ["current","switch","lists","row"],
    tools: ["current","tiles","groups","desc","menu"],
    startover: ["current","danger","two","quiet"],
    theme: ["current","tiles","icons","switch","swatch"],
    account: ["current","card","compact","banner"],
  },
  style: {
    round: ["default","sharp","crisp","soft","extra"],
    pills: ["follow","round"],
    frame: ["clay","sand","slate","teal","cream"],
  },
} as const satisfies Record<string, Record<string, readonly [string, ...string[]]>>;
