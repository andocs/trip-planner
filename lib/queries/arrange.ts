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

/**
 * Saves all arrangements. The new order is in place before this returns, so closing the arrange mode in the same click
 * never shows the old one. It goes back if the save fails.
 */
export function useSaveArrange(userId: string) {
  const qc = useQueryClient();
  const key = qk.arrange(userId);
  const mutation = useMutation({
    mutationFn: async ({ next }: { next: SavedArrange; before: SavedArrange | undefined }) => {
      // Only this column: the account's look picks in the same row are left as they are.
      const { error } = await getSupabase()
        .from("user_looks")
        .upsert({ user_id: userId, arrange: parseArrange(next), updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onError: (error, { before }) => {
      qc.setQueryData(key, before ?? {});
      toast.error("Couldn't save your card order", { description: errorMessage(error) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
  return (next: SavedArrange) => {
    void qc.cancelQueries({ queryKey: key });
    const before = qc.getQueryData<SavedArrange>(key);
    qc.setQueryData(key, parseArrange(next));
    mutation.mutate({ next, before });
  };
}
