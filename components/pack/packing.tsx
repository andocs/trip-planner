"use client";

import { Board } from "@/components/arrange/arrange";
import { EmptyText } from "@/components/view-only-banner";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ALL, NONE, PackedProgress, PackingLayout, PackingList, WhoseFilter } from "@/components/pack/packing-parts";
import { EditOnly } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteRow, useRows, useUpdateRow, type Row } from "@/lib/queries/table";
import { bySort, useSheet } from "@/lib/use-sheet";
import dynamic from "next/dynamic";
import { useLook } from "@/components/look";
import { cn } from "@/lib/utils";

const OwnerLists = dynamic(() => import("@/components/looks/pack/owner-lists").then((m) => m.OwnerLists));

/** Form sheets load on first open, keeping zod / react-hook-form / vaul out of the page's initial JS. */
const PackingSheet = dynamic(() => import("./packing-sheet").then((m) => m.PackingSheet), { ssr: false });
export { PackingSheet };

type Item = Row<"packing_items">;

const listId = (cat: string) => `list:${cat}`.slice(0, 80);

export function Packing() {
  const { data: items = [], isPending } = useRows("packing_items");
  const { data: travelers = [] } = useRows("travelers", bySort);
  const update = useUpdateRow("packing_items", "packing item");
  const remove = useDeleteRow("packing_items", "packing item");
  const sheet = useSheet<Item>();
  const [whose, setWhose] = useState(ALL);
  const [hidePacked, setHidePacked] = useState(false);
  const [defaults, setDefaults] = useState<{ category?: string; whose?: string }>();
  const look = useLook("pack");

  if (isPending) return <Skeleton className="h-64" />;

  const people = [
    ...new Set([...travelers.map((t) => t.name), ...(items.map((i) => i.whose).filter(Boolean) as string[])]),
  ];
  const categories = [...new Set(items.map((i) => i.category ?? NONE))];
  const shown = items.filter((i) => (whose === ALL || i.whose === whose) && (!hidePacked || !i.packed));

  const add = (category?: string) => {
    setDefaults(category ? { category: category === NONE ? "" : category } : undefined);
    sheet.openAdd();
  };

  const filters = (
      <div className={cn("flex flex-wrap items-center gap-2", look.filters === "sticky" && "pk-sticky-filters")}>
        {items.length > 0 && <WhoseFilter people={people} total={items.length} value={whose} onChange={setWhose} />}
        {items.length > 0 && (
          <label className="flex min-h-11 items-center gap-2 px-1 text-sm font-medium">
            <input
              type="checkbox"
              checked={hidePacked}
              onChange={(e) => setHidePacked(e.target.checked)}
              className="size-5 accent-[var(--teal)]"
            />
            Hide packed
          </label>
        )}
        <EditOnly>
          <Button size="sm" variant="secondary" onClick={() => add()} className="ml-auto">
            <Plus className="size-4" aria-hidden />
            Add
          </Button>
        </EditOnly>
      </div>
  );
  const empty = (
    <Card className="text-center">
      <p className="text-sm text-fg-muted">
        <EmptyText>Make a list by category: documents, clothes, gadgets…</EmptyText>
      </p>
      <EditOnly>
        <Button className="mt-3" onClick={() => add()}>
          Add the first item
        </Button>
      </EditOnly>
    </Card>
  );
  const toggle = (i: Item, packed: boolean) => update.mutate({ id: i.id, patch: { packed } });
  const lists = categories.flatMap((cat, index) => {
    const all = items.filter((i) => (i.category ?? NONE) === cat);
    const list = shown.filter((i) => (i.category ?? NONE) === cat);
    if (list.length === 0) return [];
    const node = (
      <PackingList
        key={cat}
        cat={cat}
        all={all}
        list={list}
        onAdd={() => add(cat)}
        onOpen={sheet.openEdit}
        onRemove={(i) => remove(i, i.item)}
        onToggle={toggle}
        defaultOpen={index === 0}
      />
    );
    return [{ cat, node }];
  });

  return (
    <>
      <Board
        name="pack"
        cards={[
          { id: "progress", label: "Progress", node: <PackedProgress items={items} /> },
          ...(look.layout === "owner" ? [] : lists.map(({ cat, node }) => ({ id: listId(cat), label: cat, node }))),
        ]}
      >
        {(slot) => (
        <PackingLayout>
          {slot("progress")}
          {filters}
          {items.length === 0 ? (
            empty
          ) : look.layout === "owner" ? (
            <OwnerLists
              items={items}
              shown={shown}
              onAdd={(owner) => {
                setDefaults(owner ? { whose: owner } : undefined);
                sheet.openAdd();
              }}
              onOpen={sheet.openEdit}
              onRemove={(i) => remove(i, i.item)}
              onToggle={toggle}
            />
          ) : (
            lists.map((l) => slot(listId(l.cat)))
          )}
        </PackingLayout>
        )}
      </Board>
      {sheet.mounted && (
        <PackingSheet
          sheet={sheet}
          categories={categories.filter((c) => c !== NONE)}
          people={people}
          defaults={defaults}
        />
      )}
    </>
  );
}
