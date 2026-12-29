"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Drawer } from "vaul";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** From 768px up, slide in from the right edge as a full-height panel instead of a centred dialog. Phones are unchanged. */
  side?: boolean;
  /** Something small in the header beside Close, e.g. a "more" menu. */
  headerExtra?: ReactNode;
  /** A small chip on the same line as the description (e.g. the status of a place). */
  badge?: ReactNode;
};

/** The line under the title: the description, then the badge on the same line. */
function SubLine({ badge, children }: { badge?: ReactNode; children: ReactNode }) {
  return badge ? (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
      {children}
      {badge}
    </div>
  ) : (
    <>{children}</>
  );
}

/**
 * Form container for every add/edit flow. A bottom sheet on phones (body scrolls, footer stays
 * pinned above the keyboard), a centered dialog from 768px up. The body and footer are shared.
 */
export function Sheet(props: SheetProps) {
  const dialog = useMedia("(min-width: 768px)");
  return dialog ? <CenteredDialog {...props} /> : <BottomSheet {...props} />;
}

function Body({ children, footer }: Pick<SheetProps, "children" | "footer">) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
      {footer && (
        <div className="shrink-0 border-t border-border bg-surface px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          {footer}
        </div>
      )}
    </>
  );
}

/**
 * Sheets are opened by state, not by a Dialog trigger, so Radix has no button to give focus back to and focus fell to the page
 * when a sheet closed. This remembers the element that had focus when the sheet opened and returns focus to it on close
 * (if it is still on the page). Layout effects of this component run before Radix moves focus into the sheet.
 */
function useRestoreFocus(open: boolean) {
  const opener = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const a = document.activeElement;
    opener.current = a instanceof HTMLElement && a !== document.body ? a : null;
  }, [open]);
  return (e: Event) => {
    e.preventDefault();
    const el = opener.current;
    opener.current = null;
    if (el?.isConnected) el.focus({ preventScroll: true });
  };
}

const closeClass =
  "-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg";

function BottomSheet({ open, onOpenChange, title, description, children, footer, className, headerExtra, badge }: SheetProps) {
  const restoreFocus = useRestoreFocus(open);
  const content = useRef<HTMLDivElement>(null);
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)]" />
        <Drawer.Content
          ref={content}
          tabIndex={-1}
          // Focus starts on the sheet itself, so Tab moves through the sheet and the focus trap holds (it did not on phones).
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            content.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={restoreFocus}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-[calc(28px*var(--rs,1))] bg-surface shadow-[var(--shadow-sheet)] outline-none",
            className,
          )}
        >
          <div className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden />
          <div className="flex items-start justify-between gap-4 px-5 pt-3 pb-2">
            <div>
              <Drawer.Title className="font-display text-2xl font-extrabold tracking-tight">{title}</Drawer.Title>
              <SubLine badge={badge}>
                {description ? (
                  <Drawer.Description className="text-sm text-fg-muted">{description}</Drawer.Description>
                ) : (
                  <Drawer.Description className="sr-only">{title}</Drawer.Description>
                )}
              </SubLine>
            </div>
            <div className="flex items-center">
              {headerExtra}
              <Drawer.Close className={closeClass}>
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </Drawer.Close>
            </div>
          </div>
          <Body footer={footer}>{children}</Body>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function CenteredDialog({ open, onOpenChange, title, description, children, footer, className, side, headerExtra, badge }: SheetProps) {
  const restoreFocus = useRestoreFocus(open);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)]" />
        <Dialog.Content
          onCloseAutoFocus={restoreFocus}
          className={cn(
            "fixed z-50 flex flex-col bg-surface outline-none",
            side
              ? "sheet-side inset-y-0 right-0 h-dvh w-[min(27.5rem,100vw)] rounded-l-3xl shadow-[-16px_0_48px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--line),-16px_0_48px_rgb(0_0_0/0.5)]"
              : "top-1/2 left-1/2 max-h-[90dvh] w-[min(32.5rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-[0_24px_60px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--line),0_24px_60px_rgb(0_0_0/0.5)]",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-2">
            <div>
              <Dialog.Title className="font-display text-2xl font-extrabold tracking-tight">{title}</Dialog.Title>
              <SubLine badge={badge}>
                {description ? (
                  <Dialog.Description className="text-sm text-fg-muted">{description}</Dialog.Description>
                ) : (
                  <Dialog.Description className="sr-only">{title}</Dialog.Description>
                )}
              </SubLine>
            </div>
            <div className="flex items-center">
              {headerExtra}
              <Dialog.Close className={closeClass}>
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </Dialog.Close>
            </div>
          </div>
          <Body footer={footer}>{children}</Body>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
