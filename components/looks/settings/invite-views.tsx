"use client";

import { Copy, RefreshCw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const NOTE = "Anyone with this link can view the trip, but only you can change it. A new link signs out everyone who joined with the old one.";

/** The invite link card in its other looks. */
export function InviteView({
  kind,
  link,
  tripName,
  pending,
  onCopy,
  onShare,
  onNewLink,
}: {
  kind: "field" | "share" | "pass" | "row";
  link: string;
  tripName: string;
  pending: boolean;
  onCopy: () => void;
  /** Left out where the browser has no share sheet. */
  onShare?: () => void;
  onNewLink: () => void;
}) {
  const input = (className: string) => (
    <input
      readOnly
      value={link}
      aria-label="Invite link"
      onFocus={(e) => e.currentTarget.select()}
      className={cn("min-h-11 min-w-0 truncate font-mono text-sm", className)}
    />
  );
  const shareButton = (className?: string) =>
    onShare && (
      <Button variant="ghost" className={className} onClick={onShare}>
        <Share2 className="size-4" aria-hidden />
        Share
      </Button>
    );
  const newButton = (className?: string) => (
    <Button variant="ghost" className={className} disabled={pending} onClick={onNewLink}>
      <RefreshCw className="size-4" aria-hidden />
      New link
    </Button>
  );
  const onDark = "text-white hover:bg-white/15 hover:text-white";

  if (kind === "field")
    return (
      <Card>
        <CardTitle>Invite link</CardTitle>
        <p className="mt-1 text-sm text-fg-muted">{NOTE}</p>
        <div className="mt-3 flex items-center gap-1 rounded-full bg-surface-2 p-1 pl-4">
          {input("flex-1 bg-transparent")}
          <Button size="sm" onClick={onCopy}>
            <Copy className="size-4" aria-hidden />
            Copy link
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {shareButton()}
          {newButton()}
        </div>
      </Card>
    );

  if (kind === "share")
    return (
      <Card className="bg-linear-135 from-[var(--g1)] to-[var(--g2)] p-5 text-white">
        <p aria-hidden className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
          Invite friends
        </p>
        <CardTitle className="text-2xl">Invite link</CardTitle>
        <p className="mt-1 text-sm">{NOTE}</p>
        <div className="mt-3 flex rounded-[calc(16px*var(--rs,1))] bg-black/25 px-3">{input("w-full bg-transparent")}</div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button className="bg-white text-[var(--g1)] hover:bg-white/90" onClick={onCopy}>
            <Copy className="size-4" aria-hidden />
            Copy link
          </Button>
          {shareButton(onDark)}
          {newButton(onDark)}
        </div>
      </Card>
    );

  if (kind === "pass")
    return (
      <Card className="grid grid-cols-[minmax(0,1fr)] overflow-hidden p-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0 p-5">
          <CardTitle>Invite link</CardTitle>
          <p className="mt-2 font-display text-[22px] leading-tight font-extrabold break-words">{tripName}</p>
          <p className="mt-1 text-sm text-fg-muted">{NOTE}</p>
        </div>
        <div className="min-w-0 border-t-[3px] border-dotted border-white/35 bg-board p-5 text-white sm:border-t-0 sm:border-l-[3px]">
          {input("w-full bg-transparent text-board-digit")}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button className="bg-board-digit text-board hover:bg-board-digit/90" onClick={onCopy}>
              <Copy className="size-4" aria-hidden />
              Copy link
            </Button>
            {shareButton(onDark)}
            {newButton(onDark)}
          </div>
        </div>
      </Card>
    );

  return (
    <Card>
      <CardTitle>Invite link</CardTitle>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {input("flex-[1_1_8rem] rounded-[calc(14px*var(--rs,1))] bg-surface-2 px-3")}
        <Button variant="secondary" size="icon" aria-label="Copy link" onClick={onCopy}>
          <Copy className="size-4" aria-hidden />
        </Button>
        {onShare && (
          <Button variant="secondary" size="icon" aria-label="Share" onClick={onShare}>
            <Share2 className="size-4" aria-hidden />
          </Button>
        )}
        {newButton()}
      </div>
      <p className="mt-2 text-sm text-fg-muted">{NOTE}</p>
    </Card>
  );
}
