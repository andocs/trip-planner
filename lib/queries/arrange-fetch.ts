import type { SupabaseClient } from "@supabase/supabase-js";
import { parseArrange, type SavedArrange } from "@/lib/arrange";
import type { Database } from "@/lib/database.types";

/** One account's card arrangements ({} when it never made one). Used by the server prefetch and the browser. */
export async function fetchArrange(supabase: SupabaseClient<Database>, userId: string): Promise<SavedArrange> {
  const { data, error } = await supabase.from("user_looks").select("arrange").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return parseArrange(data?.arrange);
}
