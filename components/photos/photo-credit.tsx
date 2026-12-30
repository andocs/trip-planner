"use client";

import { useEffect, useState, type ReactNode } from "react";
import { average, labelColours, type LabelColours } from "@/lib/photos/tone";
import { cn } from "@/lib/utils";

/** The bottom part of the photo, where the credit sits. */
const STRIP = 0.35;
const known = new Map<string, Promise<LabelColours | null>>();

/** The colours for one photo. Null when the photo's site doesn't let other sites read its pixels. */
function read(src: string): Promise<LabelColours | null> {
  const before = known.get(src);
  if (before) return before;
  const colours = new Promise<LabelColours | null>((done) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => done(null);
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 6;
        const pen = canvas.getContext("2d", { willReadFrequently: true });
        if (!pen) return done(null);
        const { naturalWidth: w, naturalHeight: h } = img;
        pen.drawImage(img, 0, h * (1 - STRIP), w, h * STRIP, 0, 0, 16, 6);
        const colour = average(pen.getImageData(0, 0, 16, 6).data);
        done(colour && labelColours(colour));
      } catch {
        done(null);
      }
    };
    img.src = src;
  });
  known.set(src, colours);
  return colours;
}

/**
 * Where a photo came from, written on the photo. The label takes its colour from the part of the photo it sits on, so it
 * reads on light and dark pictures in both themes. Until that is known, or when it can't be, it is white on dark.
 */
export function PhotoCredit({ src, className, children }: { src: string | null; className?: string; children: ReactNode }) {
  const [found, setFound] = useState<{ src: string; colours: LabelColours | null } | null>(null);
  useEffect(() => {
    if (!src) return;
    let gone = false;
    void read(src).then((colours) => {
      if (!gone) setFound({ src, colours });
    });
    return () => {
      gone = true;
    };
  }, [src]);
  return (
    <span
      data-photo-credit
      style={(found?.src === src && found?.colours) || undefined}
      className={cn("inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#16222f] px-2.5 py-1 text-xs font-bold text-white transition-colors", className)}
    >
      {children}
    </span>
  );
}
