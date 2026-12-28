import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import type { Lead, LeadStage } from "./types";

// Motion for the lead board. Each card sits in a slot (.lead-slot). The slot is
// where the card belongs in the layout; the card itself can be away from it,
// either held under the pointer or gliding back.

/** How a card looks while it's held. */
const LIFT = "rotate(2deg) scale(1.03)";
/** How far the pointer moves before a press becomes a drag. */
const DRAG_DISTANCE = 6;
/** Touch drags start with a hold, so swiping still scrolls the page. */
const HOLD_MS = 280;
/** Holding a card this close to the top or bottom of the window scrolls it. */
const SCROLL_EDGE = 72;
const GLIDE = "lead-glide";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Centres don't shift when a card is tilted or scaled; corners do.
function centre(element: Element) {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

const slotsIn = (board: Element | null) => [
  ...(board?.querySelectorAll<HTMLElement>(".lead-slot[data-lead-id]") ?? []),
];

/**
 * Makes cards glide to their new places. Call the returned function right before
 * a state change that rearranges the board.
 */
export function useGlide(board: RefObject<HTMLElement | null>) {
  const before = useRef<Map<string, { x: number; y: number; held: boolean }> | null>(null);

  // Runs after every render, but only does anything after a call to `remember`.
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || reducedMotion()) return;

    for (const slot of slotsIn(board.current)) {
      const card = slot.firstElementChild;
      if (!card || slot.dataset.held) continue;
      const start = from.get(slot.dataset.leadId!);
      if (!start) {
        card.animate([{ opacity: 0, transform: "scale(0.94)" }, {}], { duration: 260, easing: "ease-out" });
        continue;
      }
      const end = centre(slot);
      const x = start.x - end.x;
      const y = start.y - end.y;
      const distance = Math.hypot(x, y);
      if (distance < 1) continue;

      for (const running of card.getAnimations()) if (running.id === GLIDE) running.cancel();
      // A card that changes column passes over the others.
      const zIndex = start.held || Math.abs(x) > 1 ? 3 : 1;
      card.animate(
        [
          { transform: `translate(${x}px, ${y}px) ${start.held ? LIFT : "rotate(0deg) scale(1)"}`, zIndex },
          { transform: "translate(0, 0) rotate(0deg) scale(1)", zIndex },
        ],
        {
          id: GLIDE,
          // A dropped card settles quickly. One moved by a button starts from rest,
          // so it eases in and takes long enough to follow.
          duration: start.held ? Math.min(480, 260 + distance * 0.4) : Math.min(720, 400 + distance * 0.6),
          easing: start.held ? "cubic-bezier(0.3, 0.9, 0.3, 1)" : "cubic-bezier(0.5, 0, 0.2, 1)",
        },
      );
    }
  });

  return useCallback(() => {
    // Keep the first positions if several changes land in one render.
    before.current ??= new Map(
      slotsIn(board.current).map((slot) => [
        slot.dataset.leadId!,
        { ...centre(slot.firstElementChild ?? slot), held: Boolean(slot.dataset.held) },
      ]),
    );
  }, [board]);
}

export type HeldCard = {
  id: string;
  from: LeadStage;
  /** The column it would land in. Null when it's away from the board. */
  over: LeadStage | null;
  height: number;
};

/** Lets cards be picked up and carried between columns, by mouse, pen or touch. */
export function useCardDrag(
  board: RefObject<HTMLElement | null>,
  remember: () => void,
  onDrop: (lead: Lead, stage: LeadStage) => void,
) {
  const [held, setHeld] = useState<HeldCard | null>(null);
  /** Ends the current press or drag without moving the lead. */
  const cancelRef = useRef<(() => void) | null>(null);
  const lifted = useRef(false);

  const onDropRef = useRef(onDrop);
  useEffect(() => {
    onDropRef.current = onDrop;
  });

  useEffect(() => {
    // Browsers only let a page stop touch scrolling if it was listening beforehand.
    const holdStill = (event: TouchEvent) => {
      if (lifted.current) event.preventDefault();
    };
    document.addEventListener("touchmove", holdStill, { passive: false });
    return () => {
      document.removeEventListener("touchmove", holdStill);
      cancelRef.current?.();
    };
  }, []);

  const press = useCallback(
    (lead: Lead, event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0 || cancelRef.current) return;
      const slot = event.currentTarget;
      const card = slot.firstElementChild as HTMLElement;
      const box = slot.getBoundingClientRect();
      const start = { x: event.clientX, y: event.clientY };
      const pointer = { ...start };
      const { pointerId } = event;
      const touch = event.pointerType === "touch";
      let over: LeadStage | null = lead.stage;
      let frame = 0;

      const show = () => setHeld({ id: lead.id, from: lead.stage, over, height: box.height });

      const columnAtPointer = (): LeadStage | null => {
        const inside = (area: DOMRect) =>
          pointer.x >= area.left && pointer.x <= area.right && pointer.y >= area.top && pointer.y <= area.bottom;
        if (!board.current || !inside(board.current.getBoundingClientRect())) return null;
        for (const column of board.current.querySelectorAll<HTMLElement>("[data-stage]")) {
          if (inside(column.getBoundingClientRect())) return column.dataset.stage as LeadStage;
        }
        return over; // in the gap between two columns
      };

      const follow = () => {
        const fromTop = pointer.y - SCROLL_EDGE;
        const fromBottom = pointer.y - (window.innerHeight - SCROLL_EDGE);
        if (fromTop < 0) window.scrollBy(0, fromTop / 5);
        else if (fromBottom > 0) window.scrollBy(0, fromBottom / 5);

        // Measured from the slot every frame, so scrolling and shifting columns don't matter.
        const home = slot.getBoundingClientRect();
        const x = pointer.x - (start.x - box.left) - home.left;
        const y = pointer.y - (start.y - box.top) - home.top;
        card.style.transform = `translate(${x}px, ${y}px) ${LIFT}`;

        const column = columnAtPointer();
        if (column !== over) {
          over = column;
          remember();
          show();
        }
        frame = requestAnimationFrame(follow);
      };

      const lift = () => {
        lifted.current = true;
        show();
        follow();
      };

      const finish = (drop: boolean) => {
        clearTimeout(holdTimer);
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", cancel);
        window.removeEventListener("blur", cancel);
        window.removeEventListener("keydown", onKey, true);
        cancelRef.current = null;
        if (!lifted.current) return;
        lifted.current = false;
        // Letting go also counts as a click, which would open the lead.
        const ignoreClick = (click: MouseEvent) => click.stopPropagation();
        window.addEventListener("click", ignoreClick, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", ignoreClick, true));
        remember();
        card.style.transform = "";
        setHeld(null);
        if (drop && over && over !== lead.stage) onDropRef.current(lead, over);
      };
      const cancel = () => finish(false);

      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== pointerId) return;
        pointer.x = move.clientX;
        pointer.y = move.clientY;
        if (lifted.current || Math.hypot(pointer.x - start.x, pointer.y - start.y) < DRAG_DISTANCE) return;
        if (touch) cancel(); // a swipe, not a hold
        else lift();
      };
      const onUp = (up: PointerEvent) => {
        if (up.pointerId === pointerId) finish(true);
      };
      const onKey = (key: KeyboardEvent) => {
        if (key.key !== "Escape" || !lifted.current) return;
        key.preventDefault();
        cancel();
      };

      const holdTimer = touch ? setTimeout(lift, HOLD_MS) : undefined;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", cancel);
      window.addEventListener("blur", cancel);
      window.addEventListener("keydown", onKey, true);
      cancelRef.current = cancel;
    },
    [board, remember],
  );

  return { held, press };
}
