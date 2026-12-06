"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { displayName } from "@/lib/drafts";
import { fetchPeople, peopleKey } from "@/lib/queries/ideas";
import { useUser } from "@/lib/queries/trip";
import { othersHere } from "@/lib/presence";
import { setHere } from "@/lib/presence-store";
import { getSupabase } from "@/lib/supabase/client";

const subscribeOnline = (onChange: () => void) => {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
};

/**
 * Tells the trip's other members that this person has the app open, and listens for theirs. One private realtime
 * channel per trip ("presence:<trip id>"); the database only lets people in the trip join it (migration 36), so who is
 * online is never visible to anyone else. Only a display name is announced. Nothing is stored.
 * Renders nothing; the rail and the Home chip read the result through useOthersHere().
 */
export function PresenceSync({ tripId }: { tripId: string }) {
  const me = useUser().data;
  const myId = me?.id ?? null;
  const people = useQuery({ queryKey: peopleKey(tripId), queryFn: () => fetchPeople(tripId) });
  const label = people.data?.find((p) => p.user_id === myId)?.label;
  const name = displayName(label ?? null);
  // Presence pauses while offline. The server and the first render say "online", so nothing can mismatch.
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

  useEffect(() => {
    if (!myId || !online) return;
    const supabase = getSupabase();
    let cancelled = false;
    const channel = supabase.channel(`presence:${tripId}`, { config: { private: true, presence: { key: myId } } });
    channel.on("presence", { event: "sync" }, () => {
      if (!cancelled) setHere(othersHere(channel.presenceState(), myId));
    });
    void (async () => {
      // A private channel is authorised with this person's session, so hand it the token before joining.
      await supabase.realtime.setAuth();
      if (cancelled) return;
      channel.subscribe((status) => {
        if (status === "SUBSCRIBED" && !cancelled) void channel.track({ name });
      });
    })();
    return () => {
      cancelled = true;
      setHere([]);
      void supabase.removeChannel(channel);
    };
  }, [tripId, myId, name, online]);

  return null;
}
