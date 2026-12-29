const RADIUS = 26;
const ROUND = 2 * Math.PI * RADIUS;

/** The progress part of the Progress Ring, Big Numbers, Sticky Toolbar and Single Line toolbars. */
export function ToolbarSummary({ look, done, total, missing, days }: { look: string; done: number; total: number; missing: number; days: number }) {
  if (look === "ring") {
    const percent = total ? Math.round((done / total) * 100) : 0;
    return (
      <div className="flex min-w-0 flex-[1_1_320px] items-center gap-3.5">
        <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0 text-teal" aria-hidden>
          <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity=".16" strokeWidth="7" />
          {percent > 0 && (
            <circle
              cx="32"
              cy="32"
              r={RADIUS}
              fill="none"
              stroke="var(--board-digit)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={ROUND}
              strokeDashoffset={ROUND * (1 - percent / 100)}
              transform="rotate(-90 32 32)"
            />
          )}
        </svg>
        <p className="min-w-0">
          <b className="block font-display text-xl font-extrabold">{total ? `${done} of ${total}` : "Nothing planned yet"}</b>
          <span className="text-[12.5px] text-fg-muted">
            {[total ? "stops done" : "", missing ? `${missing} not on the map yet` : ""].filter(Boolean).join(" · ")}
          </span>
        </p>
      </div>
    );
  }

  if (look === "tiles") {
    const tile = "rounded-[calc(18px*var(--rs,1))] bg-surface px-3 py-3";
    const figure = "block font-display text-[26px] font-extrabold";
    const label = "font-mono text-[10px] font-bold tracking-[0.14em] text-fg-muted";
    return (
      <div className="grid min-w-0 flex-[1_1_320px] grid-cols-3 gap-2.5">
        <p className={tile}>
          <b className={figure}>
            {done}
            <span className="text-sm text-fg-muted">/{total}</span>
          </b>
          <span className={label}>DONE</span>
        </p>
        <p className={tile}>
          <b className={figure}>{days}</b>
          <span className={label}>DAYS PLANNED</span>
        </p>
        <p className={tile}>
          <b className={figure}>{missing}</b>
          <span className={label}>NOT ON MAP</span>
        </p>
      </div>
    );
  }

  return (
    <p className="min-w-0 flex-[1_1_200px] text-[13.5px] font-semibold text-fg-muted">
      {total ? `${done} of ${total} done` : "Nothing planned yet"}
      {missing > 0 && ` · ${missing} without a map position`}
    </p>
  );
}
