import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/** The admin's app-wide switches (table app_settings, migration 38). The database enforces them in reserve_api_call(). */
export type AppSettings = { discover: boolean; googlePhotos: boolean };

/** Used while the switches are unknown (offline, or before migration 38): the app shows everything, as it always did. */
export const ALL_ON: AppSettings = { discover: true, googlePhotos: true };

export async function fetchAppSettings(supabase: SupabaseClient<Database>): Promise<AppSettings> {
  const { data, error } = await supabase
    .from("app_settings")
    .select("discover_enabled, google_photos_enabled")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("The app settings row is missing.");
  return { discover: data.discover_enabled, googlePhotos: data.google_photos_enabled };
}
