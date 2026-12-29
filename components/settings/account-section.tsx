"use client";

import { Link2, LogOut } from "lucide-react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { signOutAndLeave } from "@/components/gate/no-access";
import { useLook } from "@/components/look";
import { useRole } from "@/components/trip-gate";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { useUser } from "@/lib/queries/trip";
import { useClientValue } from "@/lib/use-client-value";
import { linkGoogle } from "@/lib/supabase/client";
import { errorMessage } from "@/lib/utils";

const AccountView = dynamic(() => import("@/components/looks/settings/account-views").then((m) => m.AccountView), {
  loading: () => null,
});

/** Who is signed in, sign out, and (for link viewers) a way to keep access on every device. */
export function AccountSection() {
  const kind = useLook("settings").account;
  const user = useUser().data;
  const role = useRole();
  // The signed-in user is only known to the browser while a streamed page hydrates, so the card appears once it is live.
  const live = useClientValue(() => true, false);
  if (!live || !user) return null;

  async function keepAccess() {
    try {
      await linkGoogle("/");
    } catch (e) {
      toast.error(`Couldn't connect Google: ${errorMessage(e)}`);
    }
  }

  if (kind === "card" || kind === "compact" || kind === "banner")
    return (
      <AccountView
        kind={kind}
        email={user.email ?? ""}
        role={role === "owner" ? "Owner" : role === "editor" ? "Editor" : "Viewer"}
        onKeepAccess={user.isAnonymous ? keepAccess : undefined}
        onSignOut={signOutAndLeave}
      />
    );

  return (
    <Card>
      <CardTitle>Account</CardTitle>
      <p className="mt-1 text-sm text-fg-muted">
        {user.email ? (
          <>
            Signed in as <b className="text-fg">{user.email}</b> · {role === "owner" ? "Owner" : role === "editor" ? "Editor" : "Viewer"}
          </>
        ) : (
          "Joined with an invite link on this device."
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {user.isAnonymous && (
          <Button variant="outline" onClick={keepAccess}>
            <Link2 className="size-4" aria-hidden />
            Keep access with Google
          </Button>
        )}
        <Button variant="ghost" onClick={signOutAndLeave}>
          <LogOut className="size-4" aria-hidden />
          Sign out
        </Button>
      </div>
    </Card>
  );
}
