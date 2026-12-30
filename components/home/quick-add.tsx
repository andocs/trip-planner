"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Fab } from "@/components/ui/fab";
import { PageAdd } from "@/components/ui/page-add";
import type { Budget } from "@/lib/queries/budget";

/** The menu (and all its form code) is fetched on the first tap, keeping it out of Home's initial JS. */
const QuickAddMenu = dynamic(() => import("./quick-add-menu").then((m) => m.QuickAddMenu), { ssr: false });

/**
 * Home's add button: a menu of the most common "add" actions, each opening its own sheet. Desktop: a button floating at the top
 * right. Phones: the floating + above the tab bar.
 */
export function QuickAdd({ budget }: { budget: Budget }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const open = () => {
    setLoaded(true);
    setMenuOpen(true);
  };
  return (
    <>
      <PageAdd
        label="Add"
        menu
        aria-label="Quick add"
        className="fixed top-6 right-[max(2.5rem,calc((100vw-2560px)/2+2.5rem))] z-30"
        onPointerEnter={() => void import("./quick-add-menu")}
        onClick={open}
      />
      <Fab label="Quick add" className="lg:hidden" onPointerEnter={() => void import("./quick-add-menu")} onClick={open} />
      {loaded && <QuickAddMenu budget={budget} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />}
    </>
  );
}
