"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { parseArrange, type SavedArrange } from "@/lib/arrange";
import { getSupabase } from "@/lib/supabase/client";
import { errorMessage } from "@/lib/utils";
import { fetchArrange } from "./arrange-fetch";
import { qk } from "./keys";

/** The card arrangements this account saved ({} when it never arranged anything). */
export function useSavedArrange(userId: string | undefined) {
  return useQuery({
    queryKey: qk.arrange(userId ?? ""),
    enabled: !!userId,
    queryFn: () => fetchArrange(getSupabase(), userId!),
  });
}

/** Saves all arrangements. It shows at once and goes back if the save fails. */
export function useSaveArrange(userId: string) {
  const qc = useQueryClient();
  const key = qk.arrange(userId);
  return useMutation({
    mutationFn: async (next: SavedArrange) => {
      // Only this column: the account's look picks in the same row are left as they are.
      const { error } = await getSupabase()
        .from("user_looks")
        .upsert({ user_id: userId, arrange: parseArrange(next), updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onMutate: async (next) => {
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<SavedArrange>(key);
      qc.setQueryData(key, parseArrange(next));
      return { before };
    },
    onError: (error, _next, context) => {
      qc.setQueryData(key, context?.before ?? {});
      toast.error("Couldn't save your card order", { description: errorMessage(error) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
