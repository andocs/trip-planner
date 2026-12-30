"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, EllipsisVertical, GripVertical, LayoutDashboard } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { PreviewContext } from "@/components/looks/preview-context";
import { Button } from "@/components/ui/button";
import { neighbour, orderFor, seat, swap, type Device, type Direction, type SavedArrange } from "@/lib/arrange";
import { useSaveArrange, useSavedArrange } from "@/lib/queries/arrange";
import { useUser } from "@/lib/queries/trip";
import { cn } from "@/lib/utils";

export type BoardCard = {
  id: string;
  label: string;
  node: ReactNode;
  /** On a tab that isn't open: on phones only, or on every screen. It keeps its place in the order. */
  hidden?: "phone" | "always";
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
  if (!ctx || preview || !ctx.can) return null;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Page options"
        data-arrange-kebab
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-fg inset-ring-2 inset-ring-fg-muted before:absolute before:-inset-1.5 lg:size-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring",
          !className?.includes("absolute") && "relative",
          // Keeps its place while the cards are being arranged, so the header doesn't change height.
          ctx.arranging && "invisible",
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

/** Puts the card that belongs in a slot there. `className` is the slot's place in the page's layout. */
export type Slot = (id: string, className?: string) => ReactNode;

const HIDDEN = { phone: "max-lg:hidden", always: "hidden" };
const GAP_AFTER_SWAP = 24;

/**
 * A page's movable cards. The page always draws its own layout (`children`), with a slot for each card; arranging only
 * changes which card sits in which slot, so nothing else on the page can shift, during or after.
 */
export function Board({
  name,
  cards,
  desktopOrder,
  children,
  active = true,
}: {
  name: string;
  /** In reading order. Each card's own slot has the same id. */
  cards: BoardCard[];
  /** The reading order on a desktop, when it differs. */
  desktopOrder?: string[];
  children: (slot: Slot, cardIn: (slot: string) => string | undefined) => ReactNode;
  /** False for a board on a hidden tab. */
  active?: boolean;
}) {
  const ctx = use(ArrangeContext);
  const preview = use(PreviewContext);
  const device = useDevice();
  const userId = useUser().data?.id;
  const order = useSavedArrange(userId);
  const saved = order.data;
  const [draft, setDraft] = useState<{ device: Device; order: string[] } | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [said, setSaid] = useState(HELP);
  const onScreen = (c: BoardCard) => c.hidden !== "always" && !(c.hidden === "phone" && device === "phone");
  const visible = cards.filter(onScreen);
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

  const own = cards.map((c) => c.id);
  if (device === "desktop" && desktopOrder) own.sort((a, b) => desktopOrder.indexOf(a) - desktopOrder.indexOf(b));
  const custom = device && !preview ? orderFor(saved?.[name]?.[device], own) : own;
  const arranging = !!ctx?.arranging && active && !!saved && !!userId && !!device;
  const current = arranging && draft?.device === device ? draft.order : custom;
  const seats = seat(current, own);

  const root = useRef<Map<string, HTMLElement>>(new Map());
  const beside = useNeighbours(root, arranging, current.join("|"));
  const refocus = useRef<{ id: string; direction: Direction } | null>(null);
  useEffect(() => {
    const want = refocus.current;
    refocus.current = null;
    if (!want) return;
    // The card is drawn in another slot now: keep the keyboard on it.
    const box = root.current.get(want.id);
    const target = box?.querySelector<HTMLElement>(`[data-direction="${want.direction}"]`) ?? box?.querySelector<HTMLElement>("[data-arrange-handle]");
    target?.focus({ preventScroll: true });
    box?.scrollIntoView({ block: "nearest" });
  });
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);

  const move = (card: BoardCard, direction: Direction) => {
    const other = beside.get(card.id)?.[direction];
    if (!other || !device) return;
    refocus.current = { id: card.id, direction };
    setDraft({ device, order: swap(current, card.id, other) });
    setSaid(`${card.label} traded places with ${cards.find((c) => c.id === other)?.label}.`);
  };

  // Window listeners, not pointer capture: the handle moves in the document while it is held.
  const drag = (id: string) => (down: ReactPointerEvent) => {
    if (!device || down.button !== 0) return;
    down.preventDefault();
    setDragging(id);
    let last: { over: string; x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.clientY > window.innerHeight - 110) window.scrollBy(0, 12);
      if (e.clientY < 90) window.scrollBy(0, -12);
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-arrange-id]")?.dataset.arrangeId;
      if (over === id) last = null;
      if (!over || over === id) return;
      // Cards differ in height, so right after a trade the pointer can be on the same (or another) card: wait for a real move.
      if (last && (last.over === over || Math.hypot(e.clientX - last.x, e.clientY - last.y) < GAP_AFTER_SWAP)) return;
      last = { over, x: e.clientX, y: e.clientY };
      setDraft((now) => ({ device, order: swap(now?.device === device ? now.order : current, id, over) }));
    };
    const up = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stopDrag.current = null;
      setDragging(null);
    };
    stopDrag.current = up;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const slot: Slot = (slotId, className) => {
    const card = cards.find((c) => c.id === seats.get(slotId));
    // An empty slot keeps its element: some layouts look at whether it is empty.
    if (!card) return <div key={`slot-${slotId}`} className={className} />;
    return (
      <SlotBox
        key={card.id}
        card={card}
        className={cn(className, card.hidden && HIDDEN[card.hidden])}
        boxes={root}
        edit={
          arranging && onScreen(card)
            ? { moves: beside.get(card.id) ?? {}, dragging: dragging === card.id, onDrag: drag(card.id), onMove: (d) => move(card, d) }
            : null
        }
      />
    );
  };

  return (
    <>
      {children(slot, (id) => seats.get(id))}
      {arranging && (
        <ArrangeBar
          said={said}
          onReset={() => {
            setDraft({ device, order: own });
            setSaid("Back to the page's own order.");
          }}
          onCancel={ctx.stop}
          onClosed={() => {
            setDraft(null);
            setSaid(HELP);
          }}
          userId={userId}
          next={() => {
            const boards: SavedArrange = { ...saved, [name]: { ...saved[name], [device]: [current] } };
            // The page's own order is stored as nothing.
            if (current.join("|") === own.join("|")) delete boards[name][device];
            if (!boards[name].phone && !boards[name].desktop) delete boards[name];
            return boards;
          }}
        />
      )}
    </>
  );
}

const HELP = "Drag a card onto another, or use its arrows.";
type Moves = Partial<Record<Direction, string>>;
const NO_MOVES: ReadonlyMap<string, Moves> = new Map();

/** For each card on screen, the card each arrow would trade with. Measured after the cards are drawn. */
function useNeighbours(root: RefObject<Map<string, HTMLElement>>, on: boolean, order: string) {
  const [moves, setMoves] = useState(NO_MOVES);
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const boxes = new Map<string, DOMRect>();
        for (const [id, el] of root.current) {
          const box = el.getBoundingClientRect();
          if (box.height > 0) boxes.set(id, box);
        }
        setMoves(
          new Map(
            [...boxes.keys()].map((id) => [
              id,
              Object.fromEntries(ARROWS.map(({ direction }) => [direction, neighbour(boxes, id, direction)]).filter(([, other]) => other)) as Moves,
            ]),
          ),
        );
      });
    };
    measure();
    // Photos and fonts can still change a card's height.
    const watch = new ResizeObserver(measure);
    root.current.forEach((el) => watch.observe(el));
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [on, order, root]);
  return moves;
}

const ARROWS: { direction: Direction; Icon: typeof ArrowUp; text: string }[] = [
  { direction: "up", Icon: ArrowUp, text: "up" },
  { direction: "down", Icon: ArrowDown, text: "down" },
  { direction: "left", Icon: ArrowLeft, text: "left" },
  { direction: "right", Icon: ArrowRight, text: "right" },
];

/** One slot with its card. While arranging, the handle and arrows float over the card, so it keeps its size and place. */
function SlotBox({
  card,
  className,
  boxes,
  edit,
}: {
  card: BoardCard;
  className?: string;
  boxes: RefObject<Map<string, HTMLElement>>;
  edit: { moves: Moves; dragging: boolean; onDrag: (e: ReactPointerEvent) => void; onMove: (d: Direction) => void } | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const editing = !!edit;
  const { id } = card;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !editing) return;
    const map = boxes.current;
    map.set(id, el);
    // The card itself can't be used while it is being moved.
    const parts = [...el.children].filter((c) => !c.hasAttribute("data-arrange-bar"));
    parts.forEach((c) => c.setAttribute("inert", ""));
    return () => {
      if (map.get(id) === el) map.delete(id);
      parts.forEach((c) => c.removeAttribute("inert"));
    };
  }, [editing, id, boxes]);
  return (
    <div
      ref={ref}
      data-arrange-id={editing ? id : undefined}
      className={cn(
        className,
        editing && "relative rounded-3xl outline-2 outline-offset-2 outline-fg-muted outline-dashed",
        // A card with nothing to show (no expenses to chart, say) is left out until it has something.
        editing && "[&:not(:has(>:not([data-arrange-bar])))]:hidden",
        edit?.dragging && "opacity-60 outline-teal outline-solid",
      )}
    >
      {card.node}
      {edit && (
        <div data-arrange-bar className="absolute inset-x-2 top-2 z-30 flex items-center gap-1 rounded-2xl bg-surface p-1 text-fg shadow-float">
          <button
            type="button"
            data-arrange-handle
            aria-label={`Drag ${card.label}`}
            onPointerDown={edit.onDrag}
            className="flex min-h-11 min-w-0 flex-1 cursor-grab touch-none items-center gap-2 rounded-xl px-2 text-left text-sm font-bold focus-visible:outline-3 focus-visible:outline-ring"
          >
            <GripVertical className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{card.label}</span>
          </button>
          {ARROWS.filter(({ direction }) => edit.moves[direction]).map(({ direction, Icon, text }) => (
            <Button
              key={direction}
              size="icon"
              variant="secondary"
              data-direction={direction}
              aria-label={`Move ${card.label} ${text}`}
              onClick={() => edit.onMove(direction)}
            >
              <Icon className="size-4" aria-hidden />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Done, Cancel and Reset. It floats over the page's bottom edge, so opening it doesn't push the cards down. */
function ArrangeBar({
  said,
  next,
  onReset,
  onCancel,
  onClosed,
  userId,
}: {
  said: string;
  /** Everything to store when the account is done. */
  next: () => SavedArrange;
  onReset: () => void;
  onCancel: () => void;
  onClosed: () => void;
  userId: string;
}) {
  const save = useSaveArrange(userId);
  const bar = useRef<HTMLDivElement>(null);
  const closed = useEffectEvent(onClosed);
  useEffect(() => {
    bar.current?.querySelector("button")?.focus({ preventScroll: true });
    return () => closed();
  }, []);
  return createPortal(
    <div
      ref={bar}
      role="toolbar"
      aria-label="Arrange cards"
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="fixed inset-x-4 bottom-[calc(var(--tabbar-h)+0.75rem)] z-40 mx-auto flex max-w-md flex-wrap items-center gap-2 rounded-2xl bg-surface p-2.5 shadow-float ring-1 ring-border lg:bottom-6"
    >
      <Button
        size="sm"
        onClick={() => {
          save(next());
          onCancel();
        }}
      >
        Done
      </Button>
      <Button size="sm" variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button size="sm" variant="secondary" onClick={onReset}>
        Reset
      </Button>
      <p aria-live="polite" className="w-full text-[13px] font-semibold text-fg-muted">
        {said}
      </p>
    </div>,
    document.body,
  );
}
