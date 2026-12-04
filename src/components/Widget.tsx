import { useMemo, useRef, useState } from "react";
import type { AppData, PayLaterItem } from "../types";
import type { StockQuote } from "../lib/stocks";
import { ListPage } from "./pages/ListPage";
import { ChartsPage } from "./pages/ChartsPage";
import { StocksPage } from "./pages/StocksPage";
import { isTauri } from "../data/persist";
import { IconMinus, IconPin, IconSettings } from "./Icons";
import { useDragPaging } from "../hooks/useDragPaging";

interface Props {
  data: AppData;
  theme: "light" | "dark";
  fxRate: number;
  quotes: Record<string, StockQuote>;
  onOpenSettings: () => void;
  onToggleLock: () => void;
  onAddStock: (symbol: string) => void;
  onRemoveStock: (symbol: string) => void;
  onSetPaid: (id: string, paidMonth: string | null) => void;
  onReorder: (ids: string[]) => void;
  onUpdatePaylater: (id: string, patch: Partial<PayLaterItem>) => void;
}

async function hideWindow() {
  if (!isTauri) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().hide();
}

async function startResize() {
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().startResizeDragging("SouthEast");
}

export function Widget({ data, theme, fxRate, quotes, onOpenSettings, onToggleLock, onAddStock, onRemoveStock, onSetPaid, onReorder, onUpdatePaylater }: Props) {
  const [page, setPage] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTimeout = useRef<number | undefined>(undefined);

  const pages = useMemo(() => {
    const list: { label: string; node: React.ReactNode }[] = [
      {
        label: "รายการ",
        node: (
          <ListPage
            subscriptions={data.subscriptions}
            paylater={data.paylater}
            show={data.settings.show}
            budgetThb={data.settings.budgetThb}
            fxRate={fxRate}
            onOpenSettings={onOpenSettings}
            onSetPaid={onSetPaid}
            sortMode={data.settings.sortMode}
            onReorder={onReorder}
            onUpdatePaylater={onUpdatePaylater}
          />
        ),
      },
    ];
    if (data.settings.show.pie) {
      list.push({
        label: "สัดส่วน",
        node: (
          <ChartsPage
            subscriptions={data.subscriptions}
            paylater={data.paylater}
            show={data.settings.show}
            fxRate={fxRate}
          />
        ),
      });
    }
    if (data.settings.show.stocks) {
      list.push({
        label: "หุ้น",
        node: <StocksPage stocks={data.stocks} quotes={quotes} onAdd={onAddStock} onRemove={onRemoveStock} />,
      });
    }
    return list;
  }, [data, fxRate, quotes, onAddStock, onRemoveStock, onOpenSettings, onSetPaid, onReorder, onUpdatePaylater]);

  const activePage = Math.min(page, pages.length - 1);
  const locked = data.settings.locked;
  const drag = locked ? {} : { "data-tauri-drag-region": true };

  function scrollToPage(i: number) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setPage(i);
  }

  const dragPaging = useDragPaging(trackRef, pages.length, scrollToPage);

  function onScroll() {
    const el = trackRef.current;
    if (!el) return;
    window.clearTimeout(scrollTimeout.current);
    scrollTimeout.current = window.setTimeout(() => {
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== page) setPage(i);
    }, 60);
  }

  return (
    <div
      className="widget"
      data-wt={theme}
      data-bg={data.settings.background}
      data-border={data.settings.border ? "on" : "off"}
      style={
        {
          "--r": data.settings.corners === "sharp" || data.settings.background === "acrylic" ? "0px" : "18px",
          "--op": data.settings.opacity / 100,
          "--acc": data.settings.accent,
        } as React.CSSProperties
      }
    >
      <div className="wh" {...drag}>
        <div className="wl" {...drag}>
          <span className="pgname" {...drag}>
            {pages[activePage].label}
          </span>
          <div className="dots" role="tablist">
            {pages.map((p, i) => (
              <button
                key={p.label}
                data-i={i}
                title={p.label}
                aria-label={p.label}
                aria-current={i === activePage}
                onClick={() => scrollToPage(i)}
              />
            ))}
          </div>
        </div>
        <div className="whbtns">
          <button className="ico" title="ตั้งค่า" aria-label="ตั้งค่า" onClick={onOpenSettings}>
            <IconSettings />
          </button>
          <button
            className="ico"
            title={locked ? "ยกเลิกปักหมุด" : "ปักหมุดตำแหน่ง"}
            aria-label="ปักหมุดตำแหน่ง"
            aria-pressed={locked}
            onClick={onToggleLock}
          >
            <IconPin />
          </button>
          <button className="ico" title="ซ่อนไปที่ถาดระบบ" aria-label="ซ่อน" onClick={hideWindow}>
            <IconMinus />
          </button>
        </div>
      </div>
      <div className="track" ref={trackRef} onScroll={onScroll} {...dragPaging}>
        {pages.map((p) => (
          <div key={p.label} style={{ display: "contents" }}>
            {p.node}
          </div>
        ))}
      </div>
      {isTauri && !locked && (
        <div className="grip" onMouseDown={startResize} title="ลากเพื่อปรับขนาด" aria-hidden="true" />
      )}
    </div>
  );
}
