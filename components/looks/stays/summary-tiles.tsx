/** "Tiles" summary: the same three figures as today, with a bar under the two that are a share of something. */
export function SummaryTiles({ tiles }: { tiles: { label: string; value: string; share?: number }[] }) {
  return (
    <dl className="grid flex-1 gap-3 sm:grid-cols-3">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-[calc(22px*var(--rs,1))] bg-surface px-[18px] py-3.5 shadow-card">
          <dt className="font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase">{t.label}</dt>
          <dd className="font-display text-[22px] font-extrabold">{t.value}</dd>
          {t.share !== undefined && (
            <dd className="mt-2 h-2 overflow-hidden rounded-full bg-line-strong" aria-hidden>
              <span className="block h-full bg-teal" style={{ width: `${Math.min(100, Math.max(0, t.share * 100))}%` }} />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
