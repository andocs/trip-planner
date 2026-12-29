"use client";

import { BellRing, Plus, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

const SUGGESTIONS = [
  "Bring a power adapter",
  "Print the hotel vouchers",
  "Tell the bank about the trip",
  "Download offline maps",
];

/** "Send Pill", "Card + Suggestions", "Command Bar" and "Inline Button". */
export function Composer({
  variant,
  draft,
  onDraft,
  onSubmit,
  onAdd,
}: {
  variant: string;
  draft: string;
  onDraft: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  /** Adds a suggested reminder straight away. */
  onAdd: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const field = {
    value: draft,
    "aria-label": "New reminder",
    maxLength: 500,
  } as const;

  if (variant === "card")
    return (
      <form onSubmit={onSubmit} className="pk-comp pk-comp-card">
        <textarea
          {...field}
          rows={2}
          placeholder="What should we not forget?"
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }}
          className="w-full resize-none bg-transparent"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="pk-suggest" onClick={() => onAdd(s)}>
                {s}
              </button>
            ))}
          </div>
          <button type="submit" className="pk-go ml-auto" disabled={!draft.trim()}>
            Add reminder
          </button>
        </div>
      </form>
    );

  if (variant === "inline" && !open)
    return (
      <button type="button" className="pk-open" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden />
        Add a reminder
      </button>
    );

  return (
    <form onSubmit={onSubmit} className={`pk-comp pk-comp-${variant}`}>
      {variant === "bar" && <BellRing className="size-[18px] shrink-0 text-teal" aria-hidden />}
      <input
        {...field}
        autoFocus={variant === "inline"}
        placeholder={variant === "bar" ? "Type a reminder and press Enter" : "Add a reminder…"}
        onChange={(e) => onDraft(e.target.value)}
        className="min-h-11 min-w-0 flex-1 bg-transparent px-3"
      />
      {variant === "pill" && (
        <button type="submit" className="pk-send" aria-label="Add reminder" disabled={!draft.trim()}>
          <Send className="size-[18px]" aria-hidden />
        </button>
      )}
      {variant === "bar" && (
        <button type="submit" className="pk-kbd" aria-label="Add reminder" disabled={!draft.trim()}>
          <kbd>Enter</kbd>
        </button>
      )}
      {variant === "inline" && (
        <button type="submit" className="pk-go" aria-label="Add reminder" disabled={!draft.trim()}>
          Add
        </button>
      )}
    </form>
  );
}
