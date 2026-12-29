"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { parseLook, type SavedLook } from "@/lib/looks";
import { getSupabase } from "@/lib/supabase/client";
import { errorMessage } from "@/lib/utils";
import { qk } from "./keys";
import { fetchLook } from "./look-fetch";

export function useSavedLook(userId: string | undefined) {
  return useQuery({
    queryKey: qk.look(userId ?? ""),
    enabled: !!userId,
    queryFn: () => fetchLook(getSupabase(), userId!),
  });
}

/** Saves the whole look. It shows at once and goes back if the save fails. */
export function useSaveLook(userId: string) {
  const qc = useQueryClient();
  const key = qk.look(userId);
  return useMutation({
    mutationFn: async (next: SavedLook) => {
      const { error } = await getSupabase()
        .from("user_looks")
        .upsert({ user_id: userId, look: parseLook(next), updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onMutate: async (next) => {
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<SavedLook>(key);
      qc.setQueryData(key, parseLook(next));
      return { before };
    },
    onError: (error, _next, context) => {
      qc.setQueryData(key, context?.before ?? {});
      toast.error("Couldn't save your look", { description: errorMessage(error) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
