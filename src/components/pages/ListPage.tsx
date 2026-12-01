import { useState } from "react";
import type { PayLaterItem, SectionVisibility, Subscription } from "../../types";
import { thb, daysUntilBillDay, billDateLabel } from "../../lib/format";
import { isTrialActive, paylaterTotalThb, subPriceThb, subTotalThb, trialLabel } from "../../lib/derived";
import { IconAvatar } from "../IconAvatar";
import { IconChevronDown, IconChevronRight, IconPlus } from "../Icons";
import { ScrollPage } from "../ScrollPage";

interface Props {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  show: SectionVisibility;
  budgetThb: number;
  fxRate: number;
  onOpenSettings: () => void;
}

export function ListPage({ subscriptions, paylater, show, budgetThb, fxRate, onOpenSettings }: Props) {
  const [plOpen, setPlOpen] = useState(true);
  const subTotal = subTotalThb(subscriptions, fxRate);
  const plTotal = paylaterTotalThb(paylater);
  const total = show.paylater ? subTotal + plTotal : subTotal;
  const pct = Math.min(100, budgetThb > 0 ? (total / budgetThb) * 100 : 0);
  const over = budgetThb > 0 && total > budgetThb;

  const sorted = subscriptions
    .map((s) => ({ s, left: daysUntilBillDay(s.billDay) }))
    .sort((a, b) => a.left - b.left);

  return (
    <ScrollPage label="รายการ">
      <div className="sum">
        <small>ต้องจ่ายเดือนนี้</small>
        <div className="big">฿{thb(total)}</div>
      </div>

      {show.budget && (
        <div className="bud">
          <div className="bar">
            <i style={{ width: `${pct}%`, background: over ? "var(--red)" : undefined }} />
          </div>
          <div className={`row${over ? " dn" : ""}`}>
            {over
              ? `เกินงบ ฿${thb(total - budgetThb)} (งบ ฿${thb(budgetThb)})`
              : `เหลือ ฿${thb(budgetThb - total)} จาก ฿${thb(budgetThb)}`}
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="empty">
          <div>ยังไม่มีรายการ</div>
          <button className="empty-btn" onClick={onOpenSettings}>
            <IconPlus size={14} /> เพิ่มรายการ
          </button>
        </div>
      ) : (
        <div className="list">
          {sorted.map(({ s, left }, i) => {
            const trial = isTrialActive(s.trialEndDate);
            const date = billDateLabel(s.billDay);
            const billText = left <= 0 ? `${date} · วันนี้` : left <= 7 ? `${date} · อีก ${left} วัน` : date;
            return (
              <div className="it" key={s.id}>
                <IconAvatar domain={s.iconDomain} color={s.color} letter={s.letter} />
                <div className="n">
                  <b>
                    {s.name}
                    {trial && <span className="tag">ทดลองฟรี</span>}
                  </b>
                  <span className={i === 0 ? "soon" : undefined}>
                    {trial && s.trialEndDate ? trialLabel(s.trialEndDate) : billText}
                  </span>
                </div>
                <div className="p">
                  ฿{thb(subPriceThb(s, fxRate))}
                  {s.currency === "USD" && <span>${s.amount}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {show.paylater && (
        <div className="plbox">
          <button className="sec-h" onClick={() => setPlOpen((o) => !o)} aria-expanded={plOpen}>
            <span>ผ่อน Shopee PayLater</span>
            <span className="plsum">
              ฿{thb(plTotal)}/เดือน {plOpen ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
            </span>
          </button>
          {plOpen &&
            (paylater.length === 0 ? (
              <div className="empty">ยังไม่มีรายการผ่อน</div>
            ) : (
              paylater.map((p) => (
                <div className="pl" key={p.id}>
                  <div className="top">
                    <span>{p.name}</span>
                    <span>฿{thb(p.installmentAmount)}</span>
                  </div>
                  <div className="bar">
                    <i style={{ width: `${(p.currentInstallment / p.totalInstallments) * 100}%` }} />
                  </div>
                  <div className="meta">
                    <span>
                      งวด {p.currentInstallment}/{p.totalInstallments} · ตัดวันที่ {p.billDay}
                    </span>
                    <span>จบ {p.endLabel}</span>
                  </div>
                </div>
              ))
            ))}
        </div>
      )}
    </ScrollPage>
  );
}
