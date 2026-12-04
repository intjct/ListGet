import type { PayLaterItem, SectionVisibility, Subscription } from "../../types";
import { Donut, type DonutPart } from "../Donut";
import { daysInMonth, firstWeekdayOfMonth, monthLabel } from "../../lib/format";
import { dueThisMonth, paylaterTotalThb, subPriceThb } from "../../lib/derived";
import { isPlActive } from "../../lib/paid";
import { ScrollPage } from "../ScrollPage";

// Chart colours are picked by rank, not from brand colours, so that neighbouring
// slices stay easy to tell apart. Orange is reserved for SPayLater.
const SLICE_COLORS = ["#5b5bd6", "#e5484d", "#12a594", "#d6409f", "#2d9cdb", "#f5b301", "#8e4ec6", "#46a758", "#a18072"];
const PAYLATER_COLOR = "#e8762b";

interface Props {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  show: SectionVisibility;
  fxRate: number;
}

export function ChartsPage({ subscriptions, paylater, show, fxRate }: Props) {
  const today = new Date();
  const due = subscriptions.filter((s) => dueThisMonth(s, today));
  const plActive = show.paylater ? paylater.filter((p) => isPlActive(p, today)) : [];
  const parts: DonutPart[] = [
    ...due
      .map((s) => ({ key: s.id, name: s.name, value: subPriceThb(s, fxRate) }))
      .sort((a, b) => b.value - a.value)
      .map((p, i) => ({ ...p, color: SLICE_COLORS[i % SLICE_COLORS.length] })),
    ...(plActive.length > 0
      ? [{ key: "paylater", name: "SPayLater", value: paylaterTotalThb(plActive, today), color: PAYLATER_COLOR }]
      : []),
  ];

  const payDays = new Set(due.map((s) => s.billDay));
  const plDays = new Set(plActive.map((p) => p.billDay));
  const total = daysInMonth(today);
  const firstWeekday = firstWeekdayOfMonth(today);
  const weekdays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

  return (
    <ScrollPage label="สัดส่วน">
      {parts.length === 0 ? <div className="empty">ยังไม่มีข้อมูล</div> : <Donut parts={parts} />}

      {show.calendar && (
        <>
          <div className="sec-h" style={{ marginTop: 4 }}>
            <span>ปฏิทินวันจ่าย · {monthLabel(today)}</span>
          </div>
          <div className="cal">
            {weekdays.map((w) => (
              <span className="h" key={w}>
                {w}
              </span>
            ))}
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: total }, (_, i) => i + 1).map((d) => {
              const isPay = payDays.has(d);
              const isPl = plDays.has(d);
              const isToday = d === today.getDate();
              const cls = ["d", isPay || isPl ? "pay" : "", isPl ? "pl2" : "", isToday ? "today" : ""]
                .filter(Boolean)
                .join(" ");
              return (
                <span className={cls} key={d}>
                  {d}
                </span>
              );
            })}
          </div>
        </>
      )}
    </ScrollPage>
  );
}
