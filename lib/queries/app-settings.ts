"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ALL_ON, fetchAppSettings, type AppSettings } from "@/lib/app-settings";
import { getSupabase } from "@/lib/supabase/client";
import { errorMessage } from "@/lib/utils";
import { qk } from "./keys";

export function useAppSettingsQuery() {
  return useQuery({ queryKey: qk.appSettings, queryFn: () => fetchAppSettings(getSupabase()), retry: false });
}

/** Which Google features are on. Only decides what is shown: the database refuses the calls of a switched-off one. */
export const useAppSettings = (): AppSettings => useAppSettingsQuery().data ?? ALL_ON;

/** Flips one switch (admin only). It shows at once and goes back if the save fails. */
export function useSaveAppSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<AppSettings>) => {
      const { data, error } = await getSupabase()
        .from("app_settings")
        .update({
          ...(patch.discover !== undefined && { discover_enabled: patch.discover }),
          ...(patch.googlePhotos !== undefined && { google_photos_enabled: patch.googlePhotos }),
          updated_at: new Date().toISOString(),
        })
        .eq("singleton", true)
        .select("singleton");
      if (error) throw error;
      // Row-level security answers a refused update with zero rows, not an error.
      if (data.length === 0) throw new Error("Only the app admin can change this.");
    },
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: qk.appSettings });
      const before = qc.getQueryData<AppSettings>(qk.appSettings);
      if (before) qc.setQueryData<AppSettings>(qk.appSettings, { ...before, ...patch });
      return { before };
    },
    onError: (error, _patch, context) => {
      if (context?.before) qc.setQueryData(qk.appSettings, context.before);
      toast.error("Couldn't change the setting", { description: errorMessage(error) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.appSettings }),
  });
}
