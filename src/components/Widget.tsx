import { useMemo, useRef, useState } from "react";
import type { AppData, PayLaterItem, Subscription } from "../types";
import type { StockQuote } from "../lib/stocks";
import { ListPage } from "./pages/ListPage";
import { ChartsPage } from "./pages/ChartsPage";
import { StocksPage } from "./pages/StocksPage";
import { SettingsPanel } from "./SettingsPanel";
import { isTauri } from "../data/persist";
import { IconMinus, IconSettings } from "./Icons";

interface Props {
  data: AppData;
  fxRate: number;
  quotes: Record<string, StockQuote>;
  settingsOpen: boolean;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
  onAddStock: (symbol: string) => void;
  onRemoveStock: (symbol: string) => void;
  updateSettings: (patch: Partial<AppData["settings"]>) => void;
  addSubscription: (s: Omit<Subscription, "id">) => void;
  updateSubscription: (id: string, patch: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  addPaylater: (p: Omit<PayLaterItem, "id">) => void;
  updatePaylater: (id: string, patch: Partial<PayLaterItem>) => void;
  removePaylater: (id: string) => void;
  onExport: () => void;
  onImport: () => void;
}

const SHAPE_DIMS: Record<string, [string, string, string]> = {
  round: ["360px", "540px", "22px"],
  square: ["420px", "420px", "0px"],
  wide: ["520px", "340px", "16px"],
  sharp: ["360px", "540px", "0px"],
};

async function hideWindow() {
  if (!isTauri) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().hide();
}

export function Widget({
  data,
  fxRate,
  quotes,
  settingsOpen,
  onOpenSettings,
  onCloseSettings,
  onAddStock,
  onRemoveStock,
  updateSettings,
  addSubscription,
  updateSubscription,
  removeSubscription,
  addPaylater,
  updatePaylater,
  removePaylater,
  onExport,
  onImport,
}: Props) {
  const [page, setPage] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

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
  }, [data, fxRate, quotes, onAddStock, onRemoveStock, onOpenSettings]);

  const activePage = Math.min(page, pages.length - 1);
  const [w, h, r] = SHAPE_DIMS[data.settings.shape];

  function scrollToPage(i: number) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setPage(i);
  }

  let scrollTimeout: number | undefined;
  function onScroll() {
    const el = trackRef.current;
    if (!el) return;
    window.clearTimeout(scrollTimeout);
    scrollTimeout = window.setTimeout(() => {
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== page) setPage(i);
    }, 60);
  }

  return (
    <div
      className="widget"
      data-wt={data.settings.theme === "system" ? undefined : data.settings.theme}
      data-bg={data.settings.background}
      data-border={data.settings.border ? "on" : "off"}
      style={
        {
          "--w": w,
          "--h": h,
          "--r": r,
          "--op": data.settings.opacity / 100,
          "--acc": data.settings.accent,
          "--z": data.settings.zoom / 100,
        } as React.CSSProperties
      }
    >
      <div className="wh" data-tauri-drag-region>
        <div className="wl">
          <span className="pgname">{pages[activePage].label}</span>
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
          <button className="ico" title="ซ่อนไปที่ถาดระบบ" aria-label="ซ่อน" onClick={hideWindow}>
            <IconMinus />
          </button>
        </div>
      </div>
      <div className="track" ref={trackRef} onScroll={onScroll}>
        {pages.map((p) => (
          <div key={p.label} style={{ display: "contents" }}>
            {p.node}
          </div>
        ))}
      </div>
      {settingsOpen && (
        <SettingsPanel
          data={data}
          onClose={onCloseSettings}
          updateSettings={updateSettings}
          addSubscription={addSubscription}
          updateSubscription={updateSubscription}
          removeSubscription={removeSubscription}
          addPaylater={addPaylater}
          updatePaylater={updatePaylater}
          removePaylater={removePaylater}
          onExport={onExport}
          onImport={onImport}
        />
      )}
    </div>
  );
}
