"use client";

import { ChevronRight, Loader2, type LucideIcon } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ToolItem = {
  label: string;
  Icon: LucideIcon;
  group: "Export" | "Backup" | "Example";
  note?: string;
  busy: boolean;
  disabled: boolean;
  run: () => void;
};

/** Trip tools as tiles, groups, described rows or a menu. The same actions under the same names. */
export function ToolsView({ kind, items }: { kind: "tiles" | "groups" | "desc" | "menu"; items: ToolItem[] }) {
  const button = (item: ToolItem, className: string, iconBox?: string) => (
    <button
      key={item.label}
      type="button"
      aria-label={item.label}
      onClick={item.run}
      disabled={item.disabled}
      className={cn("min-w-0 text-left font-bold transition-colors disabled:opacity-50 motion-reduce:transition-none", className)}
    >
      <span className={cn("grid shrink-0 place-items-center text-teal", iconBox)}>
        {item.busy ? (
          <Loader2 className="size-5 animate-spin" aria-hidden />
        ) : (
          <item.Icon className="size-5" aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1 break-words">
        {item.label}
        {kind === "desc" && item.note && <span className="block text-xs font-medium text-fg-muted">{item.note}</span>}
      </span>
      {(kind === "desc" || kind === "menu") && <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />}
    </button>
  );
  const note = (item: ToolItem) =>
    item.note && (
      <p key={item.label} className="mt-1 px-1 text-xs text-fg-muted">
        {item.note}
      </p>
    );
  const box = "size-11 rounded-[calc(14px*var(--rs,1))] bg-surface";

  return (
    <Card>
      <CardTitle className="mb-3">Trip tools</CardTitle>
      {kind === "tiles" ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2.5">
          {items.map((item) =>
            button(item, "flex flex-col items-start gap-2.5 rounded-[calc(22px*var(--rs,1))] bg-surface-2 p-4 text-sm hover:bg-teal-tint", box),
          )}
        </div>
      ) : kind === "groups" ? (
        (["Export", "Backup", "Example"] as const).map((group) => (
          <div key={group} className="mt-2">
            <h3 className="font-mono text-[10px] font-bold tracking-[0.14em] text-fg-muted uppercase">{group}</h3>
            {items
              .filter((item) => item.group === group)
              .map((item) => button(item, "flex min-h-12 w-full items-center gap-3 rounded-[calc(16px*var(--rs,1))] px-2 hover:bg-surface-2"))}
            {items.filter((item) => item.group === group).map(note)}
          </div>
        ))
      ) : kind === "desc" ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
          {items.map((item) =>
            button(item, "flex min-h-14 items-center gap-3 rounded-[calc(20px*var(--rs,1))] bg-surface-2 px-3 py-2 text-sm hover:bg-teal-tint", box),
          )}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((item) => button(item, "flex min-h-12 w-full items-center gap-3 px-1 py-2 text-sm hover:text-teal"))}
        </div>
      )}
      {(kind === "tiles" || kind === "menu") && <div className="mt-2">{items.map(note)}</div>}
    </Card>
  );
}
