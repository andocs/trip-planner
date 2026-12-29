"use client";

import { NONE, PackingList } from "@/components/pack/packing-parts";
import type { Row } from "@/lib/queries/table";

type Item = Row<"packing_items">;

/** "By Owner" layout: one card per person (items with no owner are "Shared"), each row tagged with its category. */
export function OwnerLists({
  items,
  shown,
  onAdd,
  onOpen,
  onRemove,
  onToggle,
}: {
  items: Item[];
  shown: Item[];
  onAdd: (whose: string) => void;
  onOpen: (i: Item) => void;
  onRemove: (i: Item) => void;
  onToggle: (i: Item, packed: boolean) => void;
}) {
  const owners = [...new Set(items.map((i) => i.whose ?? ""))];
  return (
    <div className="pk-owns">
      {owners.map((owner) => {
        const list = shown.filter((i) => (i.whose ?? "") === owner);
        if (list.length === 0) return null;
        return (
          <PackingList
            key={owner}
            cat={owner || "Shared"}
            all={items.filter((i) => (i.whose ?? "") === owner)}
            list={list}
            tag={(i) => i.category ?? NONE}
            onAdd={() => onAdd(owner)}
            onOpen={onOpen}
            onRemove={onRemove}
            onToggle={onToggle}
          />
        );
      })}
    </div>
  );
}
