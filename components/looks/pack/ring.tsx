/** A small ring with the done count inside, for a packing list's heading. */
export function Ring({ percent, done }: { percent: number; done: number }) {
  const r = 21;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid size-12 shrink-0 place-items-center" aria-hidden>
      <svg width="48" height="48" viewBox="0 0 48 48" className="absolute inset-0 -rotate-90 text-teal">
        <circle cx="24" cy="24" r={r} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="6" />
        {percent > 0 && (
          <circle
            cx="24"
            cy="24"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - percent / 100)}
          />
        )}
      </svg>
      <span className="font-mono text-xs font-extrabold">{done}</span>
    </span>
  );
}
