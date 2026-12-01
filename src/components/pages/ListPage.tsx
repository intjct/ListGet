import { useState } from "react";
import type { PayLaterItem, SectionVisibility, Subscription } from "../../types";
import { thb, daysUntilBillDay, nextBillAmong } from "../../lib/format";
import { isTrialActive, paylaterTotalThb, subPriceThb, subTotalThb, trialLabel } from "../../lib/derived";
import { IconAvatar } from "../IconAvatar";

interface Props {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  show: SectionVisibility;
  budgetThb: number;
  fxRate: number;
}

export function ListPage({ subscriptions, paylater, show, budgetThb, fxRate }: Props) {
  const [plOpen, setPlOpen] = useState(true);
  const subTotal = subTotalThb(subscriptions, fxRate);
  const plTotal = paylaterTotalThb(paylater);
  const total = show.paylater ? subTotal + plTotal : subTotal;
  const pct = Math.min(100, budgetThb > 0 ? (total / budgetThb) * 100 : 0);

  const allBills = [
    ...subscriptions.map((s) => ({ name: s.name, billDay: s.billDay })),
    ...(show.paylater ? paylater.map((p) => ({ name: p.name, billDay: p.billDay })) : []),
  ];
  const next = nextBillAmong(allBills);

  return (
    <section className="pg" aria-label="รายการ">
      <div className="sum">
        <div>
          <small>ต้องจ่ายเดือนนี้</small>
          <div className="big">฿{thb(total)}</div>
        </div>
        {next && (
          <div style={{ textAlign: "right" }}>
            <small>ถัดไป</small>
            <b className="soon">
              {next.item.name} · {next.daysLeft <= 0 ? "วันนี้" : `อีก ${next.daysLeft} วัน`}
            </b>
          </div>
        )}
      </div>

      {show.budget && (
        <div className="bud">
          <div className="bar">
            <i style={{ width: `${pct}%` }} />
          </div>
          <div className="row">
            <span>งบ ฿{thb(budgetThb)}</span>
            <span>เหลือ ฿{thb(Math.max(0, budgetThb - total))}</span>
          </div>
        </div>
      )}

      <div>
        <div className="sec-h" style={{ marginBottom: 2 }}>
          <span>Subscription · {subscriptions.length} รายการ</span>
          <span>฿{thb(subTotal)}</span>
        </div>
        {subscriptions.length === 0 ? (
          <div className="empty">ยังไม่มีรายการ เพิ่มได้ที่ตั้งค่า</div>
        ) : (
          <div className="list">
            {subscriptions.map((s) => {
              const left = daysUntilBillDay(s.billDay);
              const trial = isTrialActive(s.trialEndDate);
              return (
                <div className="it" key={s.id}>
                  <IconAvatar domain={s.iconDomain} color={s.color} letter={s.letter} />
                  <div className="n">
                    <b>
                      {s.name}
                      {trial && <span className="tag">ทดลองฟรี</span>}
                    </b>
                    <span>
                      {trial && s.trialEndDate
                        ? trialLabel(s.trialEndDate)
                        : `ตัดบิลวันที่ ${s.billDay} · อีก ${left} วัน`}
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
      </div>

      {show.paylater && (
        <div className="plbox">
          <button className="sec-h" onClick={() => setPlOpen((o) => !o)} aria-expanded={plOpen}>
            <span>ผ่อน Shopee PayLater</span>
            <span>
              ฿{thb(plTotal)}/เดือน {plOpen ? "▾" : "▸"}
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
    </section>
  );
}
