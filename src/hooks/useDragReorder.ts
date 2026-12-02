import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

const START_PX = 8;
const EDGE_PX = 20;
const SCROLL_PX = 6;

interface Gesture {
  id: string;
  x: number;
  y: number;
  lastY: number;
  list: HTMLElement;
  active: boolean;
}

// Drag a row up or down with the mouse. Rows need a `data-id` attribute.
// Sideways drags are left to page switching.
export function useDragReorder(ids: string[], onReorder: (ids: string[]) => void) {
  const gesture = useRef<Gesture | null>(null);
  const preview = useRef<string[] | null>(null);
  const swallowClick = useRef(false);
  const scroller = useRef<number | undefined>(undefined);
  const [state, setState] = useState<{ id: string; order: string[] } | null>(null);

  useEffect(() => () => window.clearInterval(scroller.current), []);

  // Place the dragged row according to how many other rows sit above the pointer.
  function place() {
    const g = gesture.current;
    if (!g) return;
    const rows = Array.from(g.list.querySelectorAll<HTMLElement>("[data-id]"));
    const others = rows.filter((row) => row.dataset.id !== g.id);
    const index = others.filter((row) => {
      const box = row.getBoundingClientRect();
      return box.top + box.height / 2 < g.lastY;
    }).length;
    const order = others.map((row) => row.dataset.id as string);
    order.splice(index, 0, g.id);
    preview.current = order;
    setState({ id: g.id, order });
  }

  // Scroll the page while the row is held near its top or bottom edge.
  function autoScroll() {
    const g = gesture.current;
    const page = g?.list.closest<HTMLElement>(".pg");
    if (!g || !page) return;
    const box = page.getBoundingClientRect();
    const step = g.lastY < box.top + EDGE_PX ? -SCROLL_PX : g.lastY > box.bottom - EDGE_PX ? SCROLL_PX : 0;
    if (!step) return;
    page.scrollTop += step;
    place();
  }

  function finish(commit: boolean) {
    const g = gesture.current;
    const order = preview.current;
    gesture.current = null;
    preview.current = null;
    window.clearInterval(scroller.current);
    if (!g?.active) return;
    setState(null);
    if (commit && order && order.join() !== ids.join()) onReorder(order);
    // The click that follows a drag must not tick the item as paid.
    swallowClick.current = true;
    window.setTimeout(() => (swallowClick.current = false), 0);
  }

  return {
    draggingId: state?.id ?? null,
    order: state?.order ?? ids,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        const row = (e.target as Element).closest<HTMLElement>("[data-id]");
        if (!row) return;
        gesture.current = {
          id: row.dataset.id as string,
          x: e.clientX,
          y: e.clientY,
          lastY: e.clientY,
          list: e.currentTarget,
          active: false,
        };
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const g = gesture.current;
        if (!g) return;
        if (!(e.buttons & 1)) return finish(true);
        g.lastY = e.clientY;
        if (!g.active) {
          const dx = Math.abs(e.clientX - g.x);
          const dy = Math.abs(e.clientY - g.y);
          if (dx < START_PX && dy < START_PX) return;
          if (dx > dy) {
            gesture.current = null;
            return;
          }
          g.active = true;
          // Capture on the list: the row itself moves in the DOM while dragging.
          g.list.setPointerCapture(e.pointerId);
          scroller.current = window.setInterval(autoScroll, 30);
        }
        place();
      },
      onPointerUp() {
        finish(true);
      },
      onPointerCancel() {
        finish(false);
      },
      onClickCapture(e: MouseEvent) {
        if (!swallowClick.current) return;
        e.preventDefault();
        e.stopPropagation();
      },
    },
  };
}
