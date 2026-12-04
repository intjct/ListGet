import { thb } from "../lib/format";

interface Props {
  total: number;
  paid: number;
  /** 0 hides the budget text. */
  budgetThb: number;
}

// This month at a glance: what is still owed, out of the total, and how much is paid.
export function MonthSummary({ total, paid, budgetThb }: Props) {
  // Converted prices can leave a tiny remainder when everything is ticked.
  const owed = total - paid < 0.005 ? 0 : total - paid;
  const allPaid = total > 0 && owed === 0;
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const over = total > budgetThb;

  return (
    <div className="sum">
      <small>{allPaid ? "เดือนนี้" : "เหลือต้องจ่าย"}</small>
      <div className="sumline">
        <div className={`big${allPaid ? " okamt" : ""}`}>{allPaid ? "จ่ายครบแล้ว" : `฿${thb(owed)}`}</div>
        <span>{allPaid ? `฿${thb(total)}` : `จาก ฿${thb(total)}`}</span>
      </div>
      <div
        className="bar paidbar"
        role="progressbar"
        aria-label="สัดส่วนที่จ่ายแล้ว"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="sumfoot">
        <span className="okamt">จ่ายแล้ว ฿{thb(paid)}</span>
        {budgetThb > 0 && (
          <span className={over ? "dn" : undefined}>
            {over ? `เกินงบ ฿${thb(total - budgetThb)}` : `งบเหลือ ฿${thb(budgetThb - total)}`}
          </span>
        )}
      </div>
    </div>
  );
}
