"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, EllipsisVertical, GripVertical, LayoutDashboard } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { PreviewContext } from "@/components/looks/preview-context";
import { Button } from "@/components/ui/button";
import {
  defaultLayout,
  layoutFor,
  moveNextTo,
  moveToZone,
  sameLayout,
  step,
  type CardSpec,
  type Device,
  type Direction,
  type Layout,
  type SavedArrange,
} from "@/lib/arrange";
import { useSaveArrange, useSavedArrange } from "@/lib/queries/arrange";
import { useUser } from "@/lib/queries/trip";
import { cn } from "@/lib/utils";

export type BoardCard = CardSpec & {
  label: string;
  node: ReactNode;
  /** On another tab on a phone. It keeps its place in the order. */
  phoneHidden?: boolean;
};

type Ctx = {
  arranging: boolean;
  start: () => void;
  stop: () => void;
  /** Whether the page has at least two cards to move, so the menu is worth showing. */
  can: boolean;
  setCan: (can: boolean) => void;
};

const ArrangeContext = createContext<Ctx | null>(null);

/** Around a page: its header menu and its cards share whether they are being arranged. */
export function ArrangeProvider({ children }: { children: ReactNode }) {
  const [arranging, setArranging] = useState(false);
  const [can, setCan] = useState(false);
  const start = useCallback(() => setArranging(true), []);
  const stop = useCallback(() => setArranging(false), []);
  return <ArrangeContext value={{ arranging, start, stop, can, setCan }}>{children}</ArrangeContext>;
}

/** The kebab on a page's header. 32px to look at, 44px to tap. */
export function ArrangeKebab({ className }: { className?: string }) {
  const ctx = use(ArrangeContext);
  const preview = use(PreviewContext);
  if (!ctx || preview || !ctx.can || ctx.arranging) return null;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Page options"
        data-arrange-kebab
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-fg inset-ring-2 inset-ring-fg-muted before:absolute before:-inset-1.5 lg:size-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring",
          !className?.includes("absolute") && "relative",
          className,
        )}
      >
        <EllipsisVertical className="size-4" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} className="z-50 min-w-48 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
          <DropdownMenu.Item
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-fg outline-none data-[highlighted]:bg-surface-2"
            onSelect={ctx.start}
          >
            <LayoutDashboard className="size-4" aria-hidden />
            Arrange cards
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const wide = "(min-width: 1024px)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** Null until the browser has taken over: the server can't know which arrangement applies. */
const useDevice = () =>
  useSyncExternalStore<Device | null>(
    subscribe,
    () => (window.matchMedia(wide).matches ? "desktop" : "phone"),
    () => null,
  );

/**
 * A page's movable cards. Until the account arranges them the page draws `children`, its own layout, untouched. After
 * that (and while arranging) it draws `top`, the cards in the saved order, then `bottom`.
 */
export function Board({
  name,
  cards,
  children,
  top,
  bottom,
  active = true,
  columns = "lg:grid-cols-2",
  className,
}: {
  name: string;
  cards: BoardCard[];
  children: ReactNode;
  top?: ReactNode;
  bottom?: ReactNode;
  /** False for a board on a hidden tab. */
  active?: boolean;
  /** Desktop column widths, when the page has two columns. */
  columns?: string;
  className?: string;
}) {
  const ctx = use(ArrangeContext);
  const preview = use(PreviewContext);
  const device = useDevice();
  const userId = useUser().data?.id;
  const order = useSavedArrange(userId);
  const saved = order.data;
  const visible = cards.filter((c) => device !== "phone" || !c.phoneHidden);
  const setCan = ctx?.setCan;
  // Shown even when the saved order can't be loaded: a menu that is silently missing can't be explained.
  const can = active && !!userId && visible.length > 1;
  useEffect(() => {
    if (!active || !setCan) return;
    setCan(can);
    return () => setCan(false);
  }, [active, can, setCan]);

  // Arranging without the saved order would overwrite the other pages' arrangements, so it says why and stops.
  const blocked = !!ctx?.arranging && active && !saved && order.isError;
  const stop = ctx?.stop;
  const { refetch } = order;
  useEffect(() => {
    if (!blocked || !stop) return;
    stop();
    toast.error("Couldn't load your card order", { description: "Try again in a moment. If it keeps happening, the database may need an update." });
    void refetch();
  }, [blocked, stop, refetch]);

  const custom = device && !preview ? saved?.[name]?.[device] : undefined;
  const arranging = !!ctx?.arranging && active && !!saved && !!userId && !!device;
  if (!arranging && !custom) return children;
  if (!device) return children;

  const layout = layoutFor(custom, cards, device);
  if (arranging)
    return (
      <Editor
        key={device}
        name={name}
        device={device}
        cards={cards}
        saved={saved}
        userId={userId}
        start={layout}
        onClose={ctx.stop}
        top={top}
        bottom={bottom}
        columns={columns}
        className={className}
      />
    );

  return (
    <div className={cn("min-w-0 space-y-4", className)}>
      {top}
      <Zones layout={layout} columns={columns}>
        {(id) => {
          const card = visible.find((c) => c.id === id);
          return card ? (
            <div key={id} className="min-w-0 empty:hidden">
              {card.node}
            </div>
          ) : null;
        }}
      </Zones>
      {bottom}
    </div>
  );
}

/** One column on a phone; on a desktop, full width, two columns, full width. */
function Zones({
  layout,
  columns,
  children,
  editing,
}: {
  layout: Layout;
  columns: string;
  children: (id: string) => ReactNode;
  editing?: boolean;
}) {
  const zone = (i: number) => (
    <div data-arrange-zone={i} className={cn("flex min-w-0 flex-col gap-4", editing ? "min-h-4" : "empty:hidden")}>
      {layout[i].map(children)}
    </div>
  );
  if (layout.length === 1) return zone(0);
  const two = editing || layout[1].length > 0 || layout[2].length > 0;
  return (
    <div className="flex flex-col gap-4">
      {zone(0)}
      {two && (
        <div className={cn("grid items-start gap-4", columns)}>
          {zone(1)}
          {zone(2)}
        </div>
      )}
      {zone(3)}
    </div>
  );
}

const ARROWS: { direction: Direction; Icon: typeof ArrowUp; text: string }[] = [
  { direction: "up", Icon: ArrowUp, text: "up" },
  { direction: "down", Icon: ArrowDown, text: "down" },
  { direction: "left", Icon: ArrowLeft, text: "to the left column" },
  { direction: "right", Icon: ArrowRight, text: "to the right column" },
];

function Editor({
  name,
  device,
  cards,
  saved,
  userId,
  start,
  onClose,
  top,
  bottom,
  columns,
  className,
}: {
  name: string;
  device: Device;
  cards: BoardCard[];
  saved: SavedArrange;
  userId: string;
  start: Layout;
  onClose: () => void;
  top?: ReactNode;
  bottom?: ReactNode;
  columns: string;
  className?: string;
}) {
  const save = useSaveArrange(userId);
  const [layout, setLayout] = useState(start);
  const [dragging, setDragging] = useState<string | null>(null);
  const [said, setSaid] = useState("Drag a card, or use its arrows.");
  const visible = cards.filter((c) => device !== "phone" || !c.phoneHidden);
  const shown = new Set(visible.map((c) => c.id));
  // Left/right only where the page really has two columns.
  const twoColumns = device === "desktop" && cards.some((c) => c.zone === 1 || c.zone === 2);
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => bar.current?.querySelector("button")?.focus({ preventScroll: true }), []);

  const done = () => {
    const boards: SavedArrange = { ...saved, [name]: { ...saved[name], [device]: layout } };
    // The default is stored as nothing, so the page goes back to its own layout.
    if (sameLayout(layout, defaultLayout(cards, device))) delete boards[name][device];
    if (!boards[name].phone && !boards[name].desktop) delete boards[name];
    save.mutate(boards);
    onClose();
  };

  const move = (card: BoardCard, direction: Direction) => {
    const next = step(layout, card.id, direction, shown);
    if (!next) return;
    setLayout(next);
    const zone = next.findIndex((z) => z.includes(card.id));
    const list = next[zone].filter((id) => shown.has(id));
    setSaid(`${card.label}: ${list.indexOf(card.id) + 1} of ${list.length}${direction === "left" ? " in the left column" : direction === "right" ? " in the right column" : ""}.`);
  };

  // Window listeners, not pointer capture: the handle moves in the document while it is held.
  const drag = (id: string) => (down: ReactPointerEvent) => {
    down.preventDefault();
    setDragging(id);
    const onMove = (e: PointerEvent) => {
      if (e.clientY > window.innerHeight - 110) window.scrollBy(0, 12);
      if (e.clientY < 90) window.scrollBy(0, -12);
      const at = document.elementFromPoint(e.clientX, e.clientY);
      const over = at?.closest<HTMLElement>("[data-arrange-id]");
      const zone = at?.closest<HTMLElement>("[data-arrange-zone]");
      setLayout((now) => {
        const from = now.findIndex((z) => z.includes(id));
        const full = (z: number) => z === 0 || z === 3;
        if (over && over.dataset.arrangeId !== id) {
          const target = over.dataset.arrangeId!;
          const to = now.findIndex((z) => z.includes(target));
          if (now.length === 4 && full(from) !== full(to)) return now;
          const box = over.getBoundingClientRect();
          return moveNextTo(now, id, target, e.clientY > box.top + box.height / 2);
        }
        const to = zone ? Number(zone.dataset.arrangeZone) : from;
        if (!over && zone && to !== from && full(from) === full(to) && !now[to].some((x) => shown.has(x))) return moveToZone(now, id, to);
        return now;
      });
    };
    const up = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDragging(null);
    };
    stopDrag.current = up;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div className={cn("min-w-0 space-y-4", className)}>
      {top}
      <div
        ref={bar}
        role="toolbar"
        aria-label="Arrange cards"
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="sticky top-2 z-30 flex flex-wrap items-center gap-2 rounded-2xl bg-surface p-2.5 shadow-float"
      >
        <Button size="sm" onClick={done}>
          Done
        </Button>
        <Button size="sm" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setLayout(defaultLayout(cards, device))}>
          Reset
        </Button>
        <p aria-live="polite" className="w-full text-[13px] font-semibold text-fg-muted">
          {said}
        </p>
      </div>
      <Zones layout={layout} columns={columns} editing>
        {(id) => {
          const card = visible.find((c) => c.id === id);
          if (!card) return null;
          return (
            <div
              key={id}
              data-arrange-id={id}
              // A card with nothing to show (no expenses to chart, say) is left out until it has something.
              className={cn(
                "rounded-3xl outline-2 outline-offset-4 outline-fg-muted outline-dashed [&:has(>[data-arrange-body]:empty)]:hidden",
                dragging === id && "opacity-60 outline-teal outline-solid",
              )}
            >
              <div className="flex items-center gap-1 p-1">
                <button
                  type="button"
                  aria-label={`Drag ${card.label}`}
                  onPointerDown={drag(id)}
                  className="flex min-h-11 min-w-0 flex-1 cursor-grab touch-none items-center gap-2 rounded-xl px-2 text-left text-sm font-bold focus-visible:outline-3 focus-visible:outline-ring"
                >
                  <GripVertical className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{card.label}</span>
                </button>
                {ARROWS.filter((a) => twoColumns || a.direction === "up" || a.direction === "down").map(({ direction, Icon, text }) => (
                  <Button
                    key={direction}
                    size="icon"
                    variant="secondary"
                    aria-label={`Move ${card.label} ${text}`}
                    disabled={!step(layout, id, direction, shown)}
                    onClick={() => move(card, direction)}
                  >
                    <Icon className="size-4" aria-hidden />
                  </Button>
                ))}
              </div>
              <div
                data-arrange-body
                inert
                className="pointer-events-none max-h-36 overflow-hidden [mask-image:linear-gradient(#000_55%,transparent)]"
              >
                {card.node}
              </div>
            </div>
          );
        }}
      </Zones>
      {bottom}
    </div>
  );
}
