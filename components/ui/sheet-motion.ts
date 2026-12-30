/**
 * How sheets move: in, out, over one another, from a view to its edit form, and the small answers to a save.
 *
 * Every length here is multiplied by `--sheet-speed` (app/sheets.css): that one number makes all sheets slower or faster.
 * The short reactions (the tick, the shake) keep their own length, so an answer never feels late.
 *
 * Closing: screens usually take a sheet off the page the moment it closes, so there is nothing left to animate. The element
 * React has just let go of is put back for a moment as a "ghost": inert, hidden from screen readers and ignoring the pointer.
 * The page under it works at once and focus has already gone back; only the picture lingers.
 *
 * With reduced motion nothing here runs: sheets simply appear and disappear.
 */
export type SheetKind = "bottom" | "side" | "dialog";

const EASE = "cubic-bezier(.2,.8,.2,1)";
const LEAVE = "cubic-bezier(.4,0,.8,.4)";
const AWAY: Record<SheetKind, string> = { bottom: "translateY(100%)", side: "translateX(100%)", dialog: "translateY(14px) scale(.94)" };
const OPEN_MS: Record<SheetKind, number> = { bottom: 320, side: 320, dialog: 200 };
const CLOSE_MS: Record<SheetKind, number> = { bottom: 220, side: 220, dialog: 150 };
/**
 * A sheet that opens this soon after another of the same kind closed takes its place instead of sliding in. Long enough for an
 * edit form that is still being fetched the first time; the old sheet has hardly started to move by then.
 */
const SWAP_MS = 400;
/** What fades and rises into place after the sheet itself. */
const PARTS = ".form-group, .sh-body > form:not(:has(.form-group)) > *, .sh-body > ul > li, .sh-body > .space-y-4 > *";
const INVALID = "[aria-invalid=true], [data-form-error]";

type Leaving = {
  el: HTMLElement;
  kind: SheetKind;
  depth: number;
  at: number;
  top: number;
  from: Keyframe;
  scroll: number;
  /** How far its scrim had faded in: a sheet closed at once must not flash dark. */
  dark: number;
  saved: boolean;
  anims: Animation[];
  scrim?: HTMLElement;
  swappedBy?: HTMLElement;
};

/** Open sheets, lowest first. */
const stack: HTMLElement[] = [];
let leaving: Leaving[] = [];
let queued = false;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const speed = () => Number(getComputedStyle(document.documentElement).getPropertyValue("--sheet-speed")) || 1;

/** The sheet below a question steps back; the sheet below its own edit form is simply covered. */
function markUnder() {
  stack.forEach((el, i) => {
    const above = stack[i + 1];
    el.toggleAttribute("data-under", !!above && !above.hasAttribute("data-over"));
    el.toggleAttribute("data-covered", !!above?.hasAttribute("data-over"));
  });
}

function play(el: Element, frames: Keyframe[], ms: number, easing: string, delay = 0, fill: FillMode = "backwards") {
  const k = speed();
  return el.animate(frames, { duration: ms * k, delay: delay * k, easing, fill });
}

/**
 * Starts a sheet's motion. Call it in a layout effect with the sheet's own element; the returned function is its cleanup.
 * `over`: this sheet is the same thing as the one under it (a view and its edit form), so the two change over in place.
 */
export function runSheet(el: HTMLElement, kind: SheetKind, over = false): () => void {
  el.toggleAttribute("data-over", over);
  el.previousElementSibling?.toggleAttribute("data-over", over); // its scrim: the page is dark already
  const again = leaving.find((l) => l.el === el); // React's development double run: the same sheet, not a new one
  if (again) {
    again.anims.forEach((a) => a.cancel());
    leaving = leaving.filter((l) => l !== again);
  }
  stack.push(el);
  markUnder();
  const anims = reduced() ? [] : enter(el, kind);
  const stopAnswers = answers(el);

  // Someone who starts using the sheet should not have to wait for it.
  const hurry = () => anims.forEach((a) => a.playState !== "finished" && a.updatePlaybackRate(4));
  el.addEventListener("pointerdown", hurry);
  el.addEventListener("keydown", hurry);

  return () => {
    el.removeEventListener("pointerdown", hurry);
    el.removeEventListener("keydown", hurry);
    const saved = stopAnswers();
    const depth = stack.lastIndexOf(el);
    if (depth >= 0) stack.splice(depth, 1);
    markUnder();
    if (reduced()) return;
    const now = getComputedStyle(el);
    leaving.push({
      el,
      kind,
      depth,
      at: performance.now(),
      top: el.getBoundingClientRect().top,
      from: { transform: now.transform, opacity: now.opacity },
      scroll: el.querySelector(".sh-body")?.scrollTop ?? 0,
      dark: anims.find((a) => (a.effect as KeyframeEffect).target?.classList.contains("sh-scrim"))?.effect?.getComputedTiming().progress ?? 1,
      saved,
      anims,
    });
    if (!queued) {
      queued = true;
      queueMicrotask(leave);
    }
  };
}

function enter(el: HTMLElement, kind: SheetKind): Animation[] {
  const old = leaving.find((l) => l.kind === kind && !l.swappedBy && l.depth === stack.length - 1 && performance.now() - l.at < SWAP_MS);
  if (old) {
    old.swappedBy = el;
    if (old.scrim) settle(old); // already on its way out: bring it back under this one
    return crossfade(el, kind, old.top);
  }
  const below = stack[stack.length - 2];
  if (below && el.hasAttribute("data-over")) return crossfade(el, kind, below.getBoundingClientRect().top);
  const scrim = el.previousElementSibling;
  const anims = [play(el, [{ transform: AWAY[kind], opacity: kind === "dialog" ? 0 : 1 }, { transform: "none", opacity: 1 }], OPEN_MS[kind], EASE)];
  if (scrim?.classList.contains("sh-scrim")) anims.push(play(scrim, [{ opacity: 0 }, { opacity: 1 }], 220, "ease-out"));
  parts(el).forEach((p, i) =>
    anims.push(play(p, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], 260, EASE, 70 + i * 32)),
  );
  return anims;
}

/** The new sheet fades in where the old one is; on a phone, where heights differ, it also slides from the old top to its own. */
function crossfade(el: HTMLElement, kind: SheetKind, top: number): Animation[] {
  const inner = [...el.children].filter((c) => c instanceof HTMLElement);
  const fades = inner.map((c) => play(c, [{ opacity: 0 }, { opacity: 1 }], 220, "ease-out"));
  const shift = top - el.getBoundingClientRect().top;
  if (kind === "bottom" && shift) fades.push(play(el, [{ transform: `translateY(${shift}px)` }, { transform: "none" }], 300, EASE));
  return fades;
}

/** The first few blocks of a sheet, never one inside another. */
function parts(el: HTMLElement): Element[] {
  const all = [...el.querySelectorAll(PARTS)];
  return all.filter((p) => !all.some((o) => o !== p && o.contains(p))).slice(0, 7);
}

/** Runs once React is done: whatever is really gone from the page comes back as a ghost and leaves. */
function leave() {
  queued = false;
  const gone = leaving.filter((l) => !l.scrim).sort((a, b) => a.depth - b.depth);
  for (const l of gone) {
    if (l.el.isConnected) {
      leaving = leaving.filter((x) => x !== l);
      continue;
    }
    const { el } = l;
    l.anims.forEach((a) => a.cancel());
    el.inert = true;
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("data-ghost", "");
    for (const a of ["role", "aria-labelledby", "aria-describedby", "data-under"]) el.removeAttribute(a);
    for (const n of [el, ...el.querySelectorAll("[id]")]) n.removeAttribute("id");
    l.scrim = document.createElement("div");
    l.scrim.className = "sh-scrim";
    l.scrim.setAttribute("aria-hidden", "true");
    l.scrim.setAttribute("data-ghost", "");
    l.scrim.toggleAttribute("data-over", el.hasAttribute("data-over"));
    if (l.swappedBy) settle(l);
    else {
      document.body.append(l.scrim, el);
      const over = el.hasAttribute("data-over"); // back to the view under it: it only fades
      const out = over
        ? play(el, [l.from, { opacity: 0 }], 220, "ease-out", 0, "both")
        : play(el, [l.from, { transform: AWAY[l.kind], opacity: l.kind === "dialog" ? 0 : 1 }], CLOSE_MS[l.kind], LEAVE, 0, "both");
      play(l.scrim, [{ opacity: l.dark }, { opacity: 0 }], 200, "linear", 0, "both");
      if (l.saved) el.querySelector(".sh-foot [type=submit]")?.setAttribute("data-saved", "");
      clearAfter(l, out);
    }
    const body = el.querySelector(".sh-body");
    if (body) body.scrollTop = l.scroll;
  }
}

/** A swap: the old sheet goes back to (or stays at) its place under the new one while that fades in over it. */
function settle(l: Leaving) {
  const at = l.el.isConnected ? getComputedStyle(l.el).transform : "none";
  l.scrim?.remove();
  l.el.getAnimations().forEach((a) => a.cancel());
  l.swappedBy?.before(l.el);
  clearAfter(l, play(l.el, [{ transform: at, opacity: 1 }, { transform: "none", opacity: 1 }], 230, EASE));
}

function clearAfter(l: Leaving, last: Animation) {
  last.onfinish = () => {
    l.el.remove();
    l.scrim?.remove();
    leaving = leaving.filter((x) => x !== l);
  };
}

/**
 * The answer to pressing the main button of a form: fields that need another look shake, and a saved form that stays open
 * ("Keep adding") shows a tick and starts again. The cleanup says whether the sheet is closing because of a save.
 */
function answers(el: HTMLElement): () => boolean {
  let submitted = false;
  let timer = 0;
  const button = () => el.querySelector<HTMLButtonElement>(".sh-foot [type=submit]");

  const check = () => {
    if (button()?.disabled) return void (timer = window.setTimeout(check, 100)); // still saving
    if (reduced()) return;
    const wrong = [...el.querySelectorAll(INVALID)];
    if (wrong.length > 0) {
      submitted = false;
      for (const w of wrong) w.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: "ease-out" });
      return;
    }
    if (!el.querySelector<HTMLInputElement>("[data-keep-adding]")?.checked) return;
    submitted = false;
    const b = button();
    b?.setAttribute("data-saved", "");
    timer = window.setTimeout(() => b?.removeAttribute("data-saved"), 900);
    el.querySelector(".sh-body")?.scrollTo({ top: 0, behavior: "smooth" });
    parts(el).forEach((p, i) => play(p, [{ opacity: 0.25, transform: "translateX(14px)" }, { opacity: 1, transform: "none" }], 260, EASE, i * 30));
  };
  const onSubmit = (e: Event) => {
    if (!(e.target instanceof Element) || !e.target.closest(".sh-body")) return; // not the comment box in a footer
    submitted = true;
    button()?.removeAttribute("data-saved");
    clearTimeout(timer);
    timer = window.setTimeout(check, 80); // the form has been checked and drawn again by then
  };
  /** Anything else that is pressed means the sheet is not closing because of the save. */
  const onOther = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== "Escape") return;
    if (!(e.target instanceof Element && e.target.closest(".sh-foot [type=submit]"))) submitted = false;
  };
  el.addEventListener("submit", onSubmit);
  document.addEventListener("pointerdown", onOther, true);
  document.addEventListener("keydown", onOther, true);
  return () => {
    clearTimeout(timer);
    el.removeEventListener("submit", onSubmit);
    document.removeEventListener("pointerdown", onOther, true);
    document.removeEventListener("keydown", onOther, true);
    return submitted && !el.querySelector(INVALID);
  };
}
