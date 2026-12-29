import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { parseLook, type SavedLook } from "@/lib/looks";

/** One account's saved look ({} when it never chose one). Used by the server prefetch and the browser. */
export async function fetchLook(supabase: SupabaseClient<Database>, userId: string): Promise<SavedLook> {
  const { data, error } = await supabase.from("user_looks").select("look").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return parseLook(data?.look);
}
