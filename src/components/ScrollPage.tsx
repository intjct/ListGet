import { useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollPage({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);

  const check = () => {
    const el = ref.current;
    if (!el) return;
    setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  };

  useEffect(() => {
    check();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  });

  return (
    <section className="pg" aria-label={label} data-more={more} ref={ref} onScroll={check}>
      {children}
    </section>
  );
}
