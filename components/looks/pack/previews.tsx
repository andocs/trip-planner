"use client";

import { useState, type ComponentType } from "react";
import { useLook } from "@/components/look";
import { OwnerLists } from "@/components/looks/pack/owner-lists";
import { PackSectionHeader } from "@/components/looks/pack/section-header";
import { GiftRows } from "@/components/pack/gifts";
import { ReminderComposer } from "@/components/pack/reminders";
import { ALL, NONE, PackedProgress, PackingLayout, PackingList, WhoseFilter } from "@/components/pack/packing-parts";
import { ReminderList } from "@/components/pack/reminder-list";
import { useRows, type Row } from "@/lib/queries/table";
import { bySort } from "@/lib/use-sheet";

const noop = () => {};

/** The first `count` categories, each with at most `size` items shown (its progress still counts them all). */
function Lists({ items, count, size }: { items: Row<"packing_items">[]; count: number; size: number }) {
  const categories = [...new Set(items.map((i) => i.category ?? NONE))].slice(0, count);
  return categories.map((cat, index) => {
    const all = items.filter((i) => (i.category ?? NONE) === cat);
    return (
      <PackingList
        key={cat}
        cat={cat}
        all={all}
        list={all.slice(0, size)}
        onAdd={noop}
        onOpen={noop}
        onRemove={noop}
        onToggle={noop}
        defaultOpen={index === 0}
      />
    );
  });
}

function usePeople() {
  const { data: items = [] } = useRows("packing_items");
  const { data: travelers = [] } = useRows("travelers", bySort);
  const names = [...travelers.map((t) => t.name), ...(items.map((i) => i.whose).filter(Boolean) as string[])];
  return [...new Set(names)].slice(0, 3);
}

function Header() {
  return (
    <div className="space-y-4">
      <PackSectionHeader value="packing" onChange={noop} />
    </div>
  );
}

function ProgressPreview() {
  const { data: items = [] } = useRows("packing_items");
  return <PackedProgress items={items} />;
}

function Layout() {
  const { data: items = [] } = useRows("packing_items");
  const people = usePeople();
  const [whose, setWhose] = useState(ALL);
  const layout = useLook("pack").layout;
  const sample = items.slice(0, 3);
  return (
    <PackingLayout>
      <PackedProgress items={items} />
      <div className="flex flex-wrap items-center gap-2">
        <WhoseFilter people={people} value={whose} onChange={setWhose} />
      </div>
      {layout === "owner" ? (
        <OwnerLists items={sample} shown={sample} onAdd={noop} onOpen={noop} onRemove={noop} onToggle={noop} />
      ) : (
        <Lists items={items} count={layout === "threeup" ? 3 : 2} size={2} />
      )}
    </PackingLayout>
  );
}

function GiftsPreview() {
  const { data: gifts = [] } = useRows("gifts");
  return <GiftRows gifts={gifts.slice(0, 2)} onOpen={noop} onRemove={noop} onToggle={noop} />;
}

function ComposerPreview() {
  return <ReminderComposer draft="" onDraft={noop} onSubmit={noop} onAdd={noop} />;
}

function Filters() {
  const people = usePeople();
  const [whose, setWhose] = useState(ALL);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <WhoseFilter people={people} value={whose} onChange={setWhose} />
    </div>
  );
}

function ListPreview() {
  const { data: items = [] } = useRows("packing_items");
  return (
    <div className="space-y-3">
      <Lists items={items} count={1} size={3} />
    </div>
  );
}

function RemindersPreview() {
  const { data: reminders = [] } = useRows("reminders");
  return <ReminderList reminders={reminders.slice(0, 3)} onOpen={noop} onRemove={noop} />;
}

/** One preview per built part of this page: it draws that part, reading its pick with useLook("pack"). */
export const previews: Record<string, ComponentType> = {
  header: Header,
  progress: ProgressPreview,
  layout: Layout,
  filters: Filters,
  lists: ListPreview,
  rlist: RemindersPreview,
  gifts: GiftsPreview,
  composer: ComposerPreview,
};
