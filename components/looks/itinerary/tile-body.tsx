import { BedDouble, Bus, Landmark, TriangleAlert, Utensils } from "lucide-react";
import { PhotoImg } from "@/components/photos/photo-img";
import { formatDuration, timeRange } from "@/lib/format";
import type { StopRow } from "@/lib/itinerary-rows";
import { creditText } from "@/lib/photos/shared";
import type { ImageRow } from "@/lib/queries/images";
import { cn } from "@/lib/utils";
import { stopCategory } from "./category";

const ICON = { food: Utensils, stay: BedDouble, transport: Bus, sight: Landmark };

/** The Photo Tile stop card's content: a square photo (or its category), then the start time, length and end. */
export function TileBody({
  item,
  type,
  cover,
  urlOf,
  warnings,
  small,
}: {
  item: { activity: string; at_time: string | null; duration_min: number | null };
  type: string;
  cover?: ImageRow;
  urlOf: (r: ImageRow) => string | null;
  /** Things still to do (e.g. tickets to book). */
  warnings: StopRow[];
  small: boolean;
}) {
  const cat = stopCategory(type);
  const Icon = ICON[cat];
  const [from, to] = timeRange(item.at_time, item.duration_min).split(" - ");
  const facts = [formatDuration(item.duration_min), to ? `until ${to}` : ""].filter(Boolean).join(" · ");
  const placeholder = (
    <span className="it-tile-photo absolute inset-0 grid place-items-center">
      <Icon className={small ? "size-6" : "size-[34px]"} strokeWidth={1.8} aria-hidden />
      <span className="sr-only">No photo</span>
    </span>
  );
  return (
    <>
      <div data-lcat={cat} className={cn("relative shrink-0 overflow-hidden", small ? "size-16 rounded-2xl" : "size-[86px] rounded-[calc(20px*var(--rs,1))]")} title={cover ? (creditText(cover) ?? undefined) : undefined}>
        {cover ? <PhotoImg src={urlOf(cover)} alt={`Photo of ${item.activity}`} className="absolute inset-0 size-full object-cover" fallback={placeholder} /> : placeholder}
      </div>
      <div className="pointer-events-none min-w-0">
        <b className={cn("block font-display font-extrabold", small ? "text-lg" : "text-[25px] leading-tight")}>{from || "No time"}</b>
        {facts && <span className="block text-[13px] text-fg-muted">{facts}</span>}
        {!small &&
          warnings.map((w) => (
            <span key={w.label} className="mt-1 flex items-center gap-1.5 text-[13px] font-bold text-warn-text">
              <TriangleAlert className="size-3.5 shrink-0" strokeWidth={2.6} aria-hidden />
              {w.value}
            </span>
          ))}
      </div>
    </>
  );
}
