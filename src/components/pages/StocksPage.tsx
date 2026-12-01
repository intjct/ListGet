import { useState } from "react";
import type { StockTicker } from "../../types";
import type { StockQuote } from "../../lib/stocks";
import { Sparkline } from "../Sparkline";

interface Props {
  stocks: StockTicker[];
  quotes: Record<string, StockQuote>;
  onAdd: (symbol: string) => void;
  onRemove: (symbol: string) => void;
}

export function StocksPage({ stocks, quotes, onAdd, onRemove }: Props) {
  const [value, setValue] = useState("");

  return (
    <section className="pg" aria-label="หุ้น">
      <div className="sec-h">
        <span>หุ้นที่ติดตาม</span>
        <span>ราคาปิดล่าสุด</span>
      </div>
      <div>
        {stocks.length === 0 ? (
          <div className="empty">ยังไม่มีหุ้นที่ติดตาม</div>
        ) : (
          stocks.map((s) => {
            const q = quotes[s.symbol];
            const up = (q?.changePct ?? 0) >= 0;
            return (
              <div className="st" key={s.symbol}>
                <div className="tk">
                  <b>{s.symbol}</b>
                  <span>{q?.ok === false ? "ไม่มีข้อมูล" : " "}</span>
                </div>
                <Sparkline values={q?.history ?? []} up={up} />
                <div className="q">
                  {q && q.ok ? `$${q.price.toFixed(2)}` : "—"}
                  {q && q.ok && (
                    <span className={up ? "up" : "dn"}>
                      {up ? "▲" : "▼"} {Math.abs(q.changePct).toFixed(1)}%
                    </span>
                  )}
                </div>
                <button className="del" onClick={() => onRemove(s.symbol)} aria-label={`ลบ ${s.symbol}`}>
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>
      <div className="addrow">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="พิมพ์ชื่อย่อ เช่น AMZN"
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) {
              onAdd(value.trim());
              setValue("");
            }
          }}
        />
        <button
          onClick={() => {
            if (value.trim()) {
              onAdd(value.trim());
              setValue("");
            }
          }}
        >
          เพิ่ม
        </button>
      </div>
    </section>
  );
}
