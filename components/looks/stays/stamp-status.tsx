"use client";

import { ChevronDown } from "lucide-react";
import type { Status } from "@/lib/constants";
import { StatusMenu } from "./status-menu";

const stamp =
  "inline-flex -rotate-6 items-center gap-1 rounded-[calc(7px*var(--rs,1))] border-2 border-current bg-board px-3 py-1 font-mono text-[11px] font-extrabold tracking-[0.14em] text-board-digit uppercase";

/** "Stamp" status over a stay photo. Editors tap it for the status list; viewers only read it. */
export function StampStatus({
  status,
  label,
  onChange,
}: {
  status: string;
  label: string;
  /** Left out for viewers. */
  onChange?: (s: Status) => void;
}) {
  if (!onChange) return <span className={stamp}>{status}</span>;
  return (
    <StatusMenu status={status} label={label} onChange={onChange}>
      <span className={stamp}>
        {status}
        <ChevronDown className="size-3.5" aria-hidden />
      </span>
    </StatusMenu>
  );
}
