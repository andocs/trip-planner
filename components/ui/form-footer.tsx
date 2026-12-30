"use client";

import { Trash2 } from "lucide-react";
import { Button } from "./button";

/**
 * The one footer for every add/edit form. "Keep adding" (add mode, when offered) sits above the buttons; the row is always
 * [Delete] [Cancel] [Add or Save], with Delete only when editing. The submit button belongs to `formId`.
 */
export function FormFooter({
  mode,
  formId,
  submitLabel,
  pending,
  onCancel,
  onDelete,
  keepAdding,
}: {
  mode: "add" | "edit";
  formId: string;
  submitLabel?: string;
  pending?: boolean;
  onCancel: () => void;
  onDelete?: () => void;
  keepAdding?: { value: boolean; onChange: (v: boolean) => void };
}) {
  return (
    <div className="space-y-2">
      {mode === "add" && keepAdding && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold select-none">
          <input
            type="checkbox"
            data-keep-adding
            className="relative h-[30px] w-[52px] shrink-0 cursor-pointer appearance-none rounded-full bg-line-strong transition-colors before:absolute before:top-[3px] before:left-[3px] before:size-6 before:rounded-full before:bg-surface before:shadow-[0_1px_3px_rgb(0_0_0/0.3)] before:transition-[left] before:content-[''] checked:bg-teal checked:before:left-[25px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal motion-reduce:transition-none motion-reduce:before:transition-none"
            checked={keepAdding.value}
            onChange={(e) => keepAdding.onChange(e.target.checked)}
          />
          Keep adding
        </label>
      )}
      <div className="flex items-center gap-3">
        {mode === "edit" && onDelete && (
          <Button type="button" variant="secondary" size="icon" onClick={onDelete} aria-label="Delete">
            <Trash2 className="size-5 text-danger" aria-hidden />
          </Button>
        )}
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" form={formId} size="lg" className="relative flex-1" disabled={pending}>
          <span className="save-label">{submitLabel ?? (mode === "add" ? "Add" : "Save")}</span>
          {/* Drawn over the label when the form has been saved: see sheet-motion.ts. */}
          <svg className="save-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path pathLength={1} d="M5 12.5l4.6 4.6L19.5 7" />
          </svg>
        </Button>
      </div>
    </div>
  );
}
