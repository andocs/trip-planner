"use client";

import { Ban, Check, ChevronDown, Clock } from "lucide-react";
import type { Status } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { StatusMenu } from "./status-menu";

const STEPS = ["Planned", "Booked", "Done"];
const pill = "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold shadow-float";

/** Planned, Booked, Done as three dots. Any other status (Cancelled, an old idea status) is off the track: just named. */
function Tracker({ status }: { status: string }) {
  const at = STEPS.indexOf(status);
  if (at < 0) return <>{status}</>;
  return (
    <>
      <span className="sr-only">{status}</span>
      <span className="flex items-start" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className="relative flex w-13 flex-col items-center gap-0.5">
            {i < STEPS.length - 1 && <span className="absolute top-[5px] left-[calc(50%+8px)] h-0.5 w-9 border-t-2 border-dashed border-line-strong" />}
            <span className={cn("size-3 rounded-full", i < at ? "bg-teal" : i === at ? "bg-board-digit ring-2 ring-fg" : "bg-line-strong")} />
            <span className={cn("font-mono text-[9px] tracking-wide uppercase", i === at ? "font-extrabold" : "text-fg-muted")}>{s}</span>
          </span>
        ))}
      </span>
    </>
  );
}

/** "Progress Tracker", "Dot + Text" and "Tinted Chip". Each sits on its own surface, so it reads over a photo too. */
export function StatusLook({
  look,
  status,
  label,
  onChange,
}: {
  look: "tracker" | "dot" | "chip";
  status: string;
  label: string;
  /** Left out for viewers. */
  onChange?: (s: Status) => void;
}) {
  const Icon = status === "Cancelled" ? Ban : status === "Booked" || status === "Done" ? Check : Clock;
  const body = (
    <span className={cn(pill, "text-fg", look === "chip" ? "bg-teal-tint" : "bg-surface", look === "tracker" && "rounded-2xl px-1.5")}>
      {look === "tracker" ? (
        <Tracker status={status} />
      ) : (
        <>
          {look === "dot" ? <span className="size-2.5 rounded-full bg-board-digit ring-1 ring-fg" aria-hidden /> : <Icon className="size-3.5" aria-hidden />}
          {status}
        </>
      )}
      {onChange && <ChevronDown className="size-3.5 opacity-70" aria-hidden />}
    </span>
  );
  if (!onChange) return body;
  return (
    <StatusMenu status={status} label={label} onChange={onChange}>
      {body}
    </StatusMenu>
  );
}
