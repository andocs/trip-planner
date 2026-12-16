"use client";

import { ChevronDown, Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { useCanEdit } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The one add button of a screen, on desktop (lg and up). On Places and Spend it sits in the title row; on Home it floats
 * at the top right. Phones have the floating "+" (Fab) instead. Viewers never see it.
 * `hint` is a keyboard key shown on the button (the N shortcut), `menu` adds a chevron for a button that opens a menu.
 */
export function PageAdd({
  label,
  hint,
  menu,
  className,
  ...props
}: ComponentProps<"button"> & { label: string; hint?: string; menu?: boolean }) {
  const canEdit = useCanEdit();
  if (!canEdit) return null;
  return (
    <Button
      type="button"
      className={cn("hidden shrink-0 gap-2 pr-5 pl-4 shadow-float lg:inline-flex", className)}
      aria-keyshortcuts={hint}
      {...props}
    >
      <Plus className="size-5" strokeWidth={2.6} aria-hidden />
      {label}
      {menu && <ChevronDown className="size-[18px]" strokeWidth={2.6} aria-hidden />}
      {hint && (
        <kbd className="rounded-md bg-white/20 px-1.5 font-mono text-xs" aria-hidden>
          {hint}
        </kbd>
      )}
    </Button>
  );
}
