import { useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";

const START_PX = 8;
const SETTLE_MS = 400;

// Click-and-drag left/right with the mouse to change page. Touch and trackpads
// already scroll the track natively.
export function useDragPaging(
  trackRef: RefObject<HTMLDivElement | null>,
  pageCount: number,
  goToPage: (i: number) => void
) {
  const drag = useRef<{ x: number; y: number; left: number; index: number; active: boolean } | null>(null);
  const swallowClick = useRef(false);
  const settle = useRef<number | undefined>(undefined);

  function finish(x: number) {
    const d = drag.current;
    const el = trackRef.current;
    drag.current = null;
    if (!d?.active || !el) return;

    const dx = x - d.x;
    const threshold = el.clientWidth / 4;
    const step = dx <= -threshold ? 1 : dx >= threshold ? -1 : 0;
    goToPage(Math.max(0, Math.min(pageCount - 1, d.index + step)));

    // Turn snapping back on only after the smooth scroll has arrived.
    settle.current = window.setTimeout(() => delete el.dataset.dragging, SETTLE_MS);
    // The click that follows a drag must not press whatever is under the mouse.
    swallowClick.current = true;
    window.setTimeout(() => (swallowClick.current = false), 0);
  }

  return {
    onPointerDown(e: PointerEvent) {
      const el = trackRef.current;
      if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
      if ((e.target as Element).closest("input, textarea, select")) return;
      drag.current = {
        x: e.clientX,
        y: e.clientY,
        left: el.scrollLeft,
        index: Math.round(el.scrollLeft / el.clientWidth),
        active: false,
      };
    },
    onPointerMove(e: PointerEvent) {
      const d = drag.current;
      const el = trackRef.current;
      if (!d || !el) return;
      // Button released outside the window before the drag started.
      if (!(e.buttons & 1)) return finish(e.clientX);

      const dx = e.clientX - d.x;
      if (!d.active) {
        const dy = e.clientY - d.y;
        if (Math.abs(dx) < START_PX && Math.abs(dy) < START_PX) return;
        // Mostly vertical: leave this gesture to row reordering.
        if (Math.abs(dy) >= Math.abs(dx)) {
          drag.current = null;
          return;
        }
        d.active = true;
        window.clearTimeout(settle.current);
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      el.scrollLeft = d.left - dx;
    },
    onPointerUp(e: PointerEvent) {
      finish(e.clientX);
    },
    onPointerCancel() {
      if (drag.current) finish(drag.current.x);
    },
    onClickCapture(e: MouseEvent) {
      if (!swallowClick.current) return;
      e.preventDefault();
      e.stopPropagation();
    },
    onDragStart(e: MouseEvent) {
      e.preventDefault();
    },
  };
}
