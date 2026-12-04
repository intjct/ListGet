import type { PayLaterItem, SectionVisibility, SortMode, Subscription } from "../../types";
import { thb, daysUntilBill, billDateLabel } from "../../lib/format";
import { isTrialActive, paylaterTotalThb, subPriceThb, subTotalThb, trialLabel } from "../../lib/derived";
import { IconAvatar } from "../IconAvatar";
import { IconCheck, IconPlus } from "../Icons";
import { PayLaterBox } from "../PayLaterBox";
import { ScrollPage } from "../ScrollPage";
import { isPaid, isPlPaid, monthKey } from "../../lib/paid";
import { MonthSummary } from "../MonthSummary";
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
  onUpdatePaylater: (id: string, patch: Partial<PayLaterItem>) => void;
}

export function ListPage({ subscriptions, paylater, show, budgetThb, fxRate, onOpenSettings, onSetPaid, sortMode, onReorder, onUpdatePaylater }: Props) {
  const today = useToday();
  const subTotal = subTotalThb(subscriptions, fxRate, today);
  const plTotal = paylaterTotalThb(paylater, today);
  const total = show.paylater ? subTotal + plTotal : subTotal;
  const paidSubs = subTotalThb(
    subscriptions.filter((s) => isPaid(s, today)),
    fxRate,
    today
  );
  const paidPl = show.paylater ? paylaterTotalThb(paylater.filter((p) => isPlPaid(p, today)), today) : 0;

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
      <MonthSummary total={total} paid={paidSubs + paidPl} budgetThb={show.budget ? budgetThb : 0} />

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

      {show.paylater && <PayLaterBox items={paylater} onUpdate={onUpdatePaylater} />}
    </ScrollPage>
  );
}
