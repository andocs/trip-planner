"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Drawer } from "vaul";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";
import { runSheet, type SheetKind } from "./sheet-motion";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The small line above the title: the part of the trip this sheet belongs to ("Places", "Spend"). */
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** From 768px up, slide in from the right edge as a full-height panel instead of a centred dialog. Phones are unchanged. */
  side?: boolean;
  /** This sheet is the edit form of the view that is open under it: the two change over in place instead of stacking up. */
  over?: boolean;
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
 * pinned above the keyboard), a centered dialog from 768px up, or a side panel with `side` (the larger forms and every view).
 * The look is app/sheets.css, the movement is sheet-motion.ts.
 */
export function Sheet(props: SheetProps) {
  const dialog = useMedia("(min-width: 768px)");
  return dialog ? <CenteredDialog {...props} /> : <BottomSheet {...props} />;
}

/** The top of a sheet. It sits inside the dialog, so it can also start and end the sheet's movement. */
function Head({
  kind,
  over,
  eyebrow,
  headerExtra,
  close,
  children,
}: Pick<SheetProps, "eyebrow" | "headerExtra" | "over"> & { kind: SheetKind; close: ReactNode; children: ReactNode }) {
  const head = useRef<HTMLDivElement>(null);
  const [inPlace] = useState(over); // how it opened; the view under it may close first
  useLayoutEffect(() => {
    const sheet = head.current?.closest<HTMLElement>(".sh");
    if (sheet) return runSheet(sheet, kind, inPlace);
  }, [kind, inPlace]);
  return (
    <div ref={head} className="sh-head">
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="sh-eye">{eyebrow}</p>}
        {children}
      </div>
      <div className="flex items-center">
        {headerExtra}
        {close}
      </div>
    </div>
  );
}

function Body({ children, footer }: Pick<SheetProps, "children" | "footer">) {
  return (
    <>
      <div className="sh-tear" aria-hidden />
      <div className="sh-body">{children}</div>
      {footer && <div className="sh-foot">{footer}</div>}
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

function BottomSheet({ open, onOpenChange, title, eyebrow, description, children, footer, className, headerExtra, badge, over }: SheetProps) {
  const restoreFocus = useRestoreFocus(open);
  const content = useRef<HTMLDivElement>(null);
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="sh-scrim" />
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
            "sh fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-[calc(28px*var(--rs,1))] shadow-[var(--shadow-sheet)] outline-none",
            className,
          )}
        >
          <div className="sh-grab" aria-hidden />
          <Head
            kind="bottom"
            over={over}
            eyebrow={eyebrow}
            headerExtra={headerExtra}
            close={
              <Drawer.Close>
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </Drawer.Close>
            }
          >
            <Drawer.Title className="font-display font-extrabold tracking-tight">{title}</Drawer.Title>
            <SubLine badge={badge}>
              {description ? (
                <Drawer.Description className="text-sm">{description}</Drawer.Description>
              ) : (
                <Drawer.Description className="sr-only">{title}</Drawer.Description>
              )}
            </SubLine>
          </Head>
          <Body footer={footer}>{children}</Body>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function CenteredDialog({ open, onOpenChange, title, eyebrow, description, children, footer, className, side, headerExtra, badge, over }: SheetProps) {
  const restoreFocus = useRestoreFocus(open);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sh-scrim" />
        <Dialog.Content
          onCloseAutoFocus={restoreFocus}
          className={cn(
            "sh fixed z-50 flex flex-col overflow-hidden outline-none",
            side
              ? "inset-y-0 right-0 h-dvh w-[min(27.5rem,100vw)] rounded-l-[calc(28px*var(--rs,1))] shadow-[-16px_0_48px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--line),-16px_0_48px_rgb(0_0_0/0.5)]"
              : "top-1/2 left-1/2 max-h-[90dvh] w-[min(32.5rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-[0_24px_60px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--line),0_24px_60px_rgb(0_0_0/0.5)]",
            className,
          )}
        >
          <Head
            kind={side ? "side" : "dialog"}
            over={over}
            eyebrow={eyebrow}
            headerExtra={headerExtra}
            close={
              <Dialog.Close>
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </Dialog.Close>
            }
          >
            <Dialog.Title className="font-display font-extrabold tracking-tight">{title}</Dialog.Title>
            <SubLine badge={badge}>
              {description ? (
                <Dialog.Description className="text-sm">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </SubLine>
          </Head>
          <Body footer={footer}>{children}</Body>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
