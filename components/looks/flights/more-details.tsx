"use client";

import { Fragment } from "react";
import { Plus } from "lucide-react";

const label = "font-mono text-[11px] font-bold tracking-[0.14em] text-fg-muted uppercase";

function Value({ value }: { value: string | null }) {
  if (value) return value;
  return (
    <>
      <span aria-hidden>—</span>
      <span className="sr-only">Not set</span>
    </>
  );
}

/** The "Table", "Prompt", "Flap Cells" and "Inline" looks for terminal, gate and seat. `onOpen` is for editors only. */
export default function MoreDetails({
  variant,
  facts,
  onOpen,
}: {
  variant: string;
  facts: [label: string, value: string | null][];
  onOpen?: () => void;
}) {
  const wrap = "px-[18px] pb-4 lg:px-6 lg:pb-5";

  if (variant === "table")
    return (
      <div className={wrap}>
        <dl className="lk-fd-table grid grid-cols-3 rounded-[calc(18px*var(--rs,1))] bg-soft py-3">
          {facts.map(([name, value]) => (
            <div key={name} className="flex min-w-0 flex-col gap-0.5 px-3 lg:px-5">
              <dt className={label}>{name}</dt>
              <dd className="truncate font-mono text-lg font-extrabold tabular-nums">
                <Value value={value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );

  if (variant === "flap")
    return (
      <dl className={`${wrap} flex flex-wrap gap-x-5 gap-y-3`}>
        {facts.map(([name, value]) => (
          <div key={name} className="flex max-w-full min-w-0 flex-col gap-1.5">
            <dt className={label}>{name}</dt>
            <dd>
              <span className="flex flex-wrap gap-[3px]" aria-hidden>
                {[...(value || "–")].map((c, i) => (
                  <span
                    key={i}
                    className="lk-fd-cell grid h-10 min-w-7 place-items-center rounded-[7px] px-1 font-mono text-xl font-extrabold text-board-digit"
                  >
                    {c}
                  </span>
                ))}
              </span>
              <span className="sr-only">{value || "Not set"}</span>
            </dd>
          </div>
        ))}
      </dl>
    );

  if (variant === "prompt" && facts.every(([, value]) => !value))
    return (
      <div className={wrap}>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 rounded-[calc(18px*var(--rs,1))] bg-soft px-4 py-2 text-sm text-fg-muted">
          <p className="flex min-h-11 min-w-0 flex-1 basis-40 items-center">Terminal, gate and seat are not set yet</p>
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-teal px-4 font-bold text-teal-ink"
            >
              <Plus className="size-4" aria-hidden />
              Add details
            </button>
          )}
        </div>
      </div>
    );

  // "inline", and "prompt" once something is set
  return (
    <dl
      className={
        variant === "prompt"
          ? "mx-[18px] mb-4 flex flex-wrap gap-x-4 gap-y-1 rounded-[calc(18px*var(--rs,1))] bg-soft px-4 py-3 text-sm lg:mx-6 lg:mb-5"
          : `${wrap} flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm`
      }
    >
      {facts.map(([name, value], i) => (
        <Fragment key={name}>
          {variant === "inline" && i > 0 && (
            <span aria-hidden className="text-fg-muted">
              ·
            </span>
          )}
          <div className="flex max-w-full min-w-0 items-baseline gap-1.5">
            <dt className="text-fg-muted">{name}</dt>
            <dd className="truncate font-mono font-bold tabular-nums">
              <Value value={value} />
            </dd>
          </div>
        </Fragment>
      ))}
    </dl>
  );
}
