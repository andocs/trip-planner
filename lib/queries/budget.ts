"use client";

import { useStays } from "./stays";
import { useTrip } from "@/components/trip-gate";
import { estimatedTotal, parseDetails } from "@/lib/idea-details";
import {
  effectivePlanned,
  homeAmount,
  percentUsed,
  plannedByCategory,
  plannedTotal,
  remaining,
  settleUp,
  spentByCategory,
  totalSpent,
  type Settlement,
} from "@/lib/calc";
import { bySort } from "@/lib/use-sheet";
import { useRows, type Row } from "./table";

export type CategoryLine = {
  id: string | null; // null = uncategorised
  name: string;
  /** What is planned for this category: the allocation or what its flights/stays add up to, whichever is more. */
  planned: number | null;
  /** The part of `planned` that comes from flights/stays in the plan (0 for other categories). */
  itemsPlanned: number;
  spent: number;
  left: number | null;
  percent: number | null;
  category: Row<"categories"> | null;
};

export type Budget = {
  isPending: boolean;
  expenses: Row<"expenses">[];
  categories: Row<"categories">[];
  travelers: Row<"travelers">[];
  lines: CategoryLine[];
  budget: number;
  /** Total of the plan so far: every category's planned amount, plus flights/stays that have no category to land in. */
  planned: number;
  /** Budget minus the plan: what is still unplanned (negative when the plan is over budget). */
  unplanned: number;
  plannedPercent: number;
  spent: number;
  left: number;
  percent: number;
  settlement: Settlement;
};

export const byNewest = (a: Row<"expenses">, b: Row<"expenses">) =>
  b.spent_on.localeCompare(a.spent_on) || b.created_at.localeCompare(a.created_at);

/** Everything the Spend tab and the Home tiles need, derived from expenses/categories/travelers. */
export function useBudget(): Budget {
  const trip = useTrip();
  const expenses = useRows("expenses", byNewest);
  const categories = useRows("categories", bySort);
  const travelers = useRows("travelers", bySort);
  const flights = useRows("flights");
  const stays = useStays();
  const foodPlaces = useRows("food_places");
  const attractions = useRows("attractions");

  const ex = expenses.data ?? [];
  const cats = categories.data ?? [];
  const people = travelers.data ?? [];
  const byCat = spentByCategory(ex, trip);
  const known = new Set(cats.map((c) => c.id));

  // Flights and stays in the plan feed the planned amount of the category with their name (Flights, Accommodation).
  const byName = (name: string) => cats.find((c) => c.name.trim().toLowerCase() === name);
  const flightPlan = plannedTotal(flights.data ?? [], (f) => f.fare);
  const stayPlan = plannedTotal(stays.data ?? [], (x) => x.total);
  const itemsByCat = new Map<string, number>();
  let loose = 0; // in the plan but with no category to count under
  for (const [cat, amount] of [
    [byName("flights"), flightPlan],
    [byName("accommodation"), stayPlan],
  ] as const) {
    if (cat) itemsByCat.set(cat.id, (itemsByCat.get(cat.id) ?? 0) + amount);
    else loose += amount;
  }
  // Food places and sights ticked "Count in planned budget" add their estimate (dishes and service charge, or the
  // price times the travelers) under Food & Drinks and Activities & Tickets. A dropped place never counts.
  const placePlans: [string, number][] = [];
  for (const [list, kind, catName] of [
    [foodPlaces.data ?? [], "food", "food & drinks"],
    [attractions.data ?? [], "sight", "activities & tickets"],
  ] as const) {
    let sum = 0;
    for (const p of list) {
      if (p.decision === "dropped") continue;
      const d = parseDetails(kind, p.details);
      if (!d.inBudget) continue;
      const est = estimatedTotal(kind, p.price === null || p.price === undefined ? null : Number(p.price), d, people.length);
      if (est !== null) sum += homeAmount({ currency: d.currency ?? trip.home_currency, amount: est }, trip);
    }
    if (sum > 0) placePlans.push([catName, sum]);
  }
  for (const [name, amount] of placePlans) {
    const cat = byName(name);
    if (cat) itemsByCat.set(cat.id, (itemsByCat.get(cat.id) ?? 0) + amount);
    else loose += amount;
  }
  // Expenses marked "planned" (not paid yet) are plan items too, under their own category.
  for (const [id, amount] of plannedByCategory(ex, trip)) {
    if (known.has(id)) itemsByCat.set(id, (itemsByCat.get(id) ?? 0) + amount);
    else loose += amount;
  }

  const lines: CategoryLine[] = cats.map((c) => {
    const spent = byCat.get(c.id) ?? 0;
    const itemsPlanned = itemsByCat.get(c.id) ?? 0;
    const planned = effectivePlanned(c.planned === null ? null : Number(c.planned), itemsPlanned);
    return {
      id: c.id,
      name: c.name,
      planned,
      itemsPlanned,
      spent,
      left: planned === null ? null : planned - spent,
      percent: planned ? (spent / planned) * 100 : null,
      category: c,
    };
  });
  // Expenses with no category (or one that was deleted) still count toward the total.
  let other = 0;
  for (const [id, amt] of byCat) if (id === "none" || !known.has(id)) other += amt;
  if (other > 0)
    lines.push({
      id: null,
      name: "Uncategorised",
      planned: null,
      itemsPlanned: 0,
      spent: other,
      left: null,
      percent: null,
      category: null,
    });

  const budget = Number(trip.budget);
  const spent = totalSpent(ex, trip);
  const planned = lines.reduce((sum, l) => sum + (l.planned ?? 0), 0) + loose;
  return {
    isPending:
      expenses.isPending ||
      categories.isPending ||
      travelers.isPending ||
      flights.isPending ||
      stays.isPending ||
      foodPlaces.isPending ||
      attractions.isPending,
    expenses: ex,
    categories: cats,
    travelers: people,
    lines,
    budget,
    planned,
    unplanned: budget - planned,
    plannedPercent: percentUsed(budget, planned),
    spent,
    left: remaining(budget, spent),
    percent: percentUsed(budget, spent),
    settlement: settleUp(ex, people, trip),
  };
}
