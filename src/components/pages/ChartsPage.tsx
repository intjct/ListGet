import type { PayLaterItem, SectionVisibility, Subscription } from "../../types";
import { Donut, type DonutPart } from "../Donut";
import { daysInMonth, firstWeekdayOfMonth, monthLabel } from "../../lib/format";
import { dueThisMonth, subPriceThb } from "../../lib/derived";
import { ScrollPage } from "../ScrollPage";

interface Props {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  show: SectionVisibility;
  fxRate: number;
}

export function ChartsPage({ subscriptions, paylater, show, fxRate }: Props) {
  const today = new Date();
  const due = subscriptions.filter((s) => dueThisMonth(s, today));
  const parts: DonutPart[] = [
    ...due.map((s) => ({ name: s.name, value: subPriceThb(s, fxRate), color: s.color })),
    ...(show.paylater && paylater.length > 0
      ? [{ name: "ผ่อน PayLater", value: paylater.reduce((a, p) => a + p.installmentAmount, 0), color: "#e8762b" }]
      : []),
  ];

  const payDays = new Set(due.map((s) => s.billDay));
  const plDays = new Set(show.paylater ? paylater.map((p) => p.billDay) : []);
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
