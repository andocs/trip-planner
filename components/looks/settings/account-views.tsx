"use client";

import { Link2, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** The account card as a profile card, one line or a banner. */
export function AccountView({
  kind,
  email,
  role,
  onKeepAccess,
  onSignOut,
}: {
  kind: "card" | "compact" | "banner";
  email: string;
  role: string;
  /** Only for guests who can still link Google. */
  onKeepAccess?: () => void;
  onSignOut: () => void;
}) {
  const banner = kind === "banner";
  const onDark = "text-white ring-white/60 bg-white/15 hover:bg-white/25 hover:text-white";
  const who = email || "Joined with an invite link on this device.";
  const actions = (
    <div className="ml-auto flex flex-wrap justify-end gap-2">
      {onKeepAccess && (
        <Button variant="outline" className={cn(banner && onDark)} onClick={onKeepAccess}>
          <Link2 className="size-4" aria-hidden />
          Keep access with Google
        </Button>
      )}
      <Button variant="secondary" className={cn(banner && onDark)} onClick={onSignOut}>
        <LogOut className="size-4" aria-hidden />
        Sign out
      </Button>
    </div>
  );

  if (kind === "compact")
    return (
      <Card className="flex flex-wrap items-center gap-3">
        <CardTitle className="sr-only">Account</CardTitle>
        <p className="min-w-0 flex-[1_1_12rem] text-sm break-words text-fg-muted">
          {email ? (
            <>
              Signed in as <b className="text-fg">{email}</b> · {role}
            </>
          ) : (
            who
          )}
        </p>
        {actions}
      </Card>
    );

  return (
    <Card
      className={cn("flex flex-wrap items-center gap-4", banner && "bg-linear-135 from-[var(--g1)] to-[var(--g2)] p-5 text-white")}
    >
      {!banner && email && <Avatar name={email} className="size-[60px] text-lg" />}
      <div className="flex min-w-0 flex-[1_1_10rem] flex-col items-start">
        <CardTitle className={cn(banner && "font-mono text-[10px] font-bold tracking-[0.14em] uppercase")}>Account</CardTitle>
        <p className={cn("max-w-full break-words", banner ? "font-display text-xl font-extrabold" : "text-[15px] font-bold")}>
          {who}
        </p>
        {banner ? (
          <span className="text-sm">{role}</span>
        ) : (
          <span className="mt-1.5 rounded-full bg-board px-3 py-0.5 font-mono text-[11px] font-bold text-board-digit">{role}</span>
        )}
      </div>
      {actions}
    </Card>
  );
}
