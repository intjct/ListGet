import { useState } from "react";
import type { PayLaterItem, SectionVisibility, SortMode, Subscription } from "../../types";
import { thb, daysUntilBill, billDateLabel } from "../../lib/format";
import { isTrialActive, paylaterTotalThb, subPriceThb, subTotalThb, trialLabel } from "../../lib/derived";
import { IconAvatar } from "../IconAvatar";
import { IconCheck, IconChevronDown, IconChevronRight, IconPlus } from "../Icons";
import { ScrollPage } from "../ScrollPage";
import { isPaid, monthKey } from "../../lib/paid";
import { useToday } from "../../hooks/useToday";
import { useDragReorder } from "../../hooks/useDragReorder";

interface Props {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  show: SectionVisibility;
  budgetThb: number;
  fxRate: number;
  onOpenSettings: () => void;
  onSetPaid: (id: string, paidMonth: string | null) => void;
  sortMode: SortMode;
  onReorder: (ids: string[]) => void;
}

export function ListPage({ subscriptions, paylater, show, budgetThb, fxRate, onOpenSettings, onSetPaid, sortMode, onReorder }: Props) {
  const [plOpen, setPlOpen] = useState(true);
  const today = useToday();
  const subTotal = subTotalThb(subscriptions, fxRate, today);
  const plTotal = paylaterTotalThb(paylater);
  const total = show.paylater ? subTotal + plTotal : subTotal;
  const pct = Math.min(100, budgetThb > 0 ? (total / budgetThb) * 100 : 0);
  const over = budgetThb > 0 && total > budgetThb;

  const rows = subscriptions.map((s) => ({ s, left: daysUntilBill(s, today), paid: isPaid(s, today) }));
  if (sortMode === "date") rows.sort((a, b) => a.left - b.left);
  // Highlight the closest bill still to pay, wherever it sits in the list.
  const nextId = rows.filter((x) => !x.paid).sort((a, b) => a.left - b.left)[0]?.s.id;
  const reorder = useDragReorder(
    rows.map((x) => x.s.id),
    onReorder
  );
  const sorted = reorder.order.flatMap((id) => rows.find((x) => x.s.id === id) ?? []);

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
        <div className="list" {...reorder.handlers}>
          {sorted.map(({ s, left, paid }) => {
            const trial = isTrialActive(s.trialEndDate);
            const date = billDateLabel(s, today);
            const rel = left <= 0 ? "วันนี้" : left <= 7 ? `อีก ${left} วัน` : null;
            const next = s.id === nextId;
            const cls = `it${paid ? " paid" : ""}${reorder.draggingId === s.id ? " lifted" : ""}`;
            return (
              <div className={cls} key={s.id} data-id={s.id}>
                <button
                  className="paybtn"
                  aria-pressed={paid}
                  aria-label={`จ่ายแล้ว: ${s.name}`}
                  title={paid ? "กดเพื่อยกเลิก" : "กดเมื่อจ่ายแล้ว"}
                  onClick={() => onSetPaid(s.id, paid ? null : monthKey())}
                >
                  <IconAvatar domain={s.iconDomain} color={s.color} letter={s.letter} />
                  <span className="paycheck">
                    <IconCheck size={18} />
                  </span>
                </button>
                <div className="n">
                  <b>
                    {s.name}
                    {s.cycle === "yearly" && <span className="tag neutral">รายปี</span>}
                    {trial && <span className="tag">ทดลองฟรี</span>}
                  </b>
                  {paid ? (
                    <span>
                      <em className="paidtag">จ่ายแล้ว</em> {date}
                    </span>
                  ) : (
                    <span className={next ? "soon" : undefined}>
                      {trial && s.trialEndDate ? (
                        trialLabel(s.trialEndDate)
                      ) : (
                        <>
                          {date}
                          {rel && <i className="rel"> · {rel}</i>}
                        </>
                      )}
                    </span>
                  )}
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
