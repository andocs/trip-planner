"use client";

import { Backpack, Bell, Gift } from "lucide-react";
import { giftsProgress, packedProgress } from "@/lib/calc";
import { useRows } from "@/lib/queries/table";

/** The three Pack sections with their icon and count (no count until the rows have loaded). */
export function usePackTabs() {
  const items = useRows("packing_items").data;
  const gifts = useRows("gifts").data;
  const reminders = useRows("reminders").data;
  const packed = items && packedProgress(items);
  const bought = gifts && giftsProgress(gifts);
  return [
    { value: "packing", label: "Packing", Icon: Backpack, count: packed && `${packed.done}/${packed.total}` },
    { value: "gifts", label: "Pasalubong", Icon: Gift, count: bought && `${bought.done}/${bought.total}` },
    { value: "reminders", label: "Reminders", Icon: Bell, count: reminders && String(reminders.length) },
  ];
}
