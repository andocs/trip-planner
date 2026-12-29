/** The Progress Bar toolbar: how many stops are done, as words and a bar. */
export function ProgressBar({ done, total, missing }: { done: number; total: number; missing: number }) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="min-w-0 flex-[1_1_320px]">
      <p className="mb-2 flex justify-between gap-3 font-extrabold">
        <span>{total ? `${done} of ${total} done` : "Nothing planned yet"}</span>
        {total > 0 && <span className="font-mono text-xs text-fg-muted">{percent}%</span>}
      </p>
      <div className="h-3 overflow-hidden rounded-full bg-surface" aria-hidden>
        <div className="it-progress h-full rounded-full" style={{ width: `${total ? Math.max(percent, 1.5) : 0}%` }} />
      </div>
      {missing > 0 && (
        <p className="mt-1.5 text-[13px] text-fg-muted">
          {missing} {missing === 1 ? "stop has" : "stops have"} no map position yet.
        </p>
      )}
    </div>
  );
}
