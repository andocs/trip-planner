"use client";

import { EmptyText } from "@/components/view-only-banner";
import { BellRing, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ReminderList } from "@/components/pack/reminder-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { newId, useDeleteRow, useInsertRow, useRows, type Row } from "@/lib/queries/table";
import { useSheet } from "@/lib/use-sheet";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";

/** Form sheets load on first open, keeping zod / react-hook-form / vaul out of the page's initial JS. */
const ReminderSheet = dynamic(() => import("./reminder-sheet").then((m) => m.ReminderSheet), { ssr: false });

const Composer = dynamic(() => import("@/components/looks/pack/composer").then((m) => m.Composer));

type Reminder = Row<"reminders">;

/** The quick-add form, in whichever look is picked. */
export function ReminderComposer({
  draft,
  onDraft,
  onSubmit,
  onAdd,
}: {
  draft: string;
  onDraft: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  onAdd: (text: string) => void;
}) {
  const variant = useLook("pack").composer;
  if (variant !== "current")
    return <Composer variant={variant} draft={draft} onDraft={onDraft} onSubmit={onSubmit} onAdd={onAdd} />;
  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <Input
        value={draft}
        onChange={(e) => onDraft(e.target.value)}
        placeholder="Add a reminder…"
        aria-label="New reminder"
        maxLength={500}
      />
      <Button type="submit" size="icon" aria-label="Add reminder" disabled={!draft.trim()}>
        <Plus className="size-5" aria-hidden />
      </Button>
    </form>
  );
}

export function Reminders() {
  const { data: reminders = [], isPending } = useRows("reminders");
  const insert = useInsertRow("reminders", "reminder");
  const remove = useDeleteRow("reminders", "reminder");
  const sheet = useSheet<Reminder>();
  const [draft, setDraft] = useState("");

  const add = (text: string) => insert.mutate([{ id: newId(), text: text.slice(0, 500) }]);

  // Quick add straight from the list: type and press enter.
  function quickAdd(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    add(text);
    setDraft("");
  }

  return (
    <div className="space-y-3">
      <ReminderComposer draft={draft} onDraft={setDraft} onSubmit={quickAdd} onAdd={add} />
      {isPending ? (
        <Skeleton className="h-32" />
      ) : reminders.length === 0 ? (
        <Card className="text-center">
          <BellRing className="mx-auto size-8 text-muted" aria-hidden />
          <p className="mt-2 text-sm text-fg-muted">
            <EmptyText>Notes to self: visas, insurance, &ldquo;bring the adapter&rdquo;…</EmptyText>
          </p>
        </Card>
      ) : (
        <ReminderList reminders={reminders} onOpen={sheet.openEdit} onRemove={(r) => remove(r, "the reminder")} />
      )}
      {sheet.mounted && <ReminderSheet sheet={sheet} />}
    </div>
  );
}
