import type { Tables } from "@/lib/database.types";

/**
 * Made-up rows for the Settings look previews, used only for tables the trip has nothing in. They live in the previews'
 * own cache and are never saved.
 */
export type SampleTable =
  | "travelers"
  | "categories"
  | "expenses"
  | "destinations"
  | "packing_items"
  | "itinerary_items"
  | "flights"
  | "transfers"
  | "gifts"
  | "reminders"
  | "hotel_ideas"
  | "food_places"
  | "menu_items"
  | "attractions"
  | "votes"
  | "comments";

export type SampleTrip = { id: string; start_date: string | null; home_currency: string; foreign_currency: string };
/** The travelers and categories the preview holds (real or made up), so sample rows can point at them. */
export type SampleRefs = { travelers: { id: string; name: string }[]; categories: { id: string }[] };

const CREATED = "2030-01-01T00:00:00.000Z";

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function sampleRows<T extends SampleTable>(table: T, trip: SampleTrip, refs: SampleRefs): Tables<T>[] {
  const trip_id = trip.id;
  const day = (n: number) => addDays(trip.start_date ?? "2030-03-10", n);
  const base = (name: string, n: number) => ({ id: `sample-${name}-${n}`, trip_id, created_at: CREATED });
  const first = refs.travelers[0];
  const second = refs.travelers[1] ?? first;

  const rows: { [K in SampleTable]: () => Tables<K>[] } = {
    travelers: () => [
      { ...base("traveler", 1), name: "Sam", payment: null, sort: 0, user_id: null },
      { ...base("traveler", 2), name: "Alex", payment: null, sort: 1, user_id: null },
    ],
    categories: () => [
      { ...base("category", 1), name: "Food", planned: 8000, sort: 0 },
      { ...base("category", 2), name: "Transport", planned: 5000, sort: 1 },
      { ...base("category", 3), name: "Sights", planned: 3000, sort: 2 },
    ],
    expenses: () =>
      [
        { description: "Noodle dinner", amount: 850, paid_by: first?.id, status: "paid", on: 0 },
        { description: "Airport bus", amount: 320, paid_by: second?.id, status: "paid", on: 1 },
        { description: "Museum tickets", amount: 600, paid_by: first?.id, status: "planned", on: 2 },
      ].map((e, i) => ({
        ...base("expense", i + 1),
        description: e.description,
        amount: e.amount,
        currency: trip.home_currency,
        category_id: refs.categories[i % (refs.categories.length || 1)]?.id ?? null,
        paid_by: e.paid_by ?? null,
        status: e.status,
        spent_on: day(e.on),
        note: null,
        rate: null,
        split: null,
        source_id: null,
        source_table: null,
      })),
    destinations: () => [
      { ...base("destination", 1), city: "Hanoi", country: "Vietnam", lat: 21.03, lng: 105.85, nights: 2, sort: 0 },
      { ...base("destination", 2), city: "Sapa", country: "Vietnam", lat: 22.34, lng: 103.84, nights: 2, sort: 1 },
    ],
    packing_items: () =>
      [
        { item: "Passport", category: "Documents", whose: first?.name, packed: true },
        { item: "Rain jacket", category: "Clothes", whose: second?.name, packed: false },
        { item: "Charger", category: "Clothes", whose: first?.name, packed: false },
      ].map((p, i) => ({ ...base("packing", i + 1), ...p, whose: p.whose ?? null })),
    itinerary_items: () =>
      [
        { activity: "Old Quarter walk", type: "Sightseeing", at_time: "09:00", d: 1, position: 0, done: true },
        { activity: "Lunch at the market", type: "Food & Drink", at_time: "12:00", d: 1, position: 1, done: false },
        { activity: "Lake viewpoint", type: "Activity", at_time: "10:00", d: 2, position: 0, done: false },
      ].map(({ d, ...s }, i) => ({
        ...base("stop", i + 1),
        ...s,
        day: d,
        on_date: day(d - 1),
        city: "Hanoi",
        kind: "stop",
        duration_min: 90,
        details: {},
        note: null,
        source_id: null,
        source_table: null,
        tentative: false,
      })),
    flights: () =>
      [
        { flight_no: "XA 101", from_code: "MNL", to_code: "HAN", on: 0, dep: "08:00", arr: "10:30", dep_tz: "Asia/Manila", arr_tz: "Asia/Ho_Chi_Minh", status: "Booked" },
        { flight_no: "XA 102", from_code: "HAN", to_code: "MNL", on: 4, dep: "14:00", arr: "18:20", dep_tz: "Asia/Ho_Chi_Minh", arr_tz: "Asia/Manila", status: "Planned" },
      ].map(({ on, dep, arr, ...f }, i) => ({
        ...base("flight", i + 1),
        ...f,
        airline: "Example Air",
        departs_at: `${day(on)}T${dep}`,
        arrives_at: `${day(on)}T${arr}`,
        duration_min: null,
        fare: 6500,
        gate: "12",
        seat: "14A",
        terminal: "1",
        has_ref: false,
      })),
    transfers: () => [
      { ...base("transfer", 1), route: "Hanoi to Sapa", provider: "Night bus", cost_text: "350,000 VND", link: null },
      { ...base("transfer", 2), route: "Airport to Old Quarter", provider: "Limousine van", cost_text: "150,000 VND", link: null },
    ],
    gifts: () => [
      { ...base("gift", 1), for_whom: "Mum", gift: "Coffee beans", budget: 500, bought: true },
      { ...base("gift", 2), for_whom: "Office", gift: "Snacks", budget: 800, bought: false },
    ],
    reminders: () => [
      { ...base("reminder", 1), text: "Check passport expiry" },
      { ...base("reminder", 2), text: "Exchange some cash" },
      { ...base("reminder", 3), text: "Download offline maps" },
    ],
    hotel_ideas: () =>
      [
        { hotel: "Lantern House", city: "Hanoi", is_stay: true, stay_status: "Booked", decision: "confirmed", check_in: day(0), check_out: day(2), total: 4800 },
        { hotel: "Terrace Lodge", city: "Sapa", is_stay: true, stay_status: "Planned", decision: "confirmed", check_in: day(2), check_out: day(4), total: 5600 },
        { hotel: "Riverside Rooms", city: "Hanoi", is_stay: false, stay_status: "Planned", decision: "draft", check_in: null, check_out: null, total: 3900 },
      ].map((h, i) => ({
        ...base("hotel", i + 1),
        ...h,
        nights: 2,
        room: null,
        confirmation: null,
        deal_breaker: false,
        details: {},
      })),
    food_places: () =>
      [
        { name: "Corner Pho", price: 150, decision: "confirmed" },
        { name: "Egg Coffee Loft", price: 90, decision: "draft" },
      ].map((p, i) => ({ ...base("food", i + 1), ...p, city: "Hanoi", day: null, note: null, status: "Idea", deal_breaker: false, details: {} })),
    menu_items: () => [{ ...base("dish", 1), restaurant: "Corner Pho", dish: "Beef pho", price_foreign: 60000 }],
    attractions: () =>
      [
        { name: "Lake Temple", price: 80, decision: "draft" },
        { name: "Water Puppet Show", price: 250, decision: "confirmed" },
      ].map((p, i) => ({ ...base("sight", i + 1), ...p, city: "Hanoi", day: null, note: null, status: "Idea", deal_breaker: false, details: {} })),
    votes: () => [
      { ...base("vote", 1), item_table: "food_places", item_id: "sample-food-2", user_id: "sample-user-1", value: "in", updated_at: CREATED },
      { ...base("vote", 2), item_table: "attractions", item_id: "sample-sight-1", user_id: "sample-user-2", value: "maybe", updated_at: CREATED },
    ],
    comments: () => [
      { ...base("comment", 1), item_table: "attractions", item_id: "sample-sight-1", user_id: "sample-user-1", body: "Go early." },
    ],
  };
  return rows[table]();
}
