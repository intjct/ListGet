export function thb(n: number): string {
  return Math.round(n).toLocaleString("th-TH");
}

export interface BillSchedule {
  billDay: number;
  cycle?: "monthly" | "yearly";
  billMonth?: number;
}

export function nextBillDate(bill: BillSchedule, today = new Date()): Date {
  const yearly = bill.cycle === "yearly";
  const month = yearly ? (bill.billMonth ?? 1) - 1 : today.getMonth();
  const d = new Date(today.getFullYear(), month, bill.billDay);
  if (d < stripTime(today)) {
    if (yearly) d.setFullYear(d.getFullYear() + 1);
    else d.setMonth(d.getMonth() + 1);
  }
  return d;
}

export function daysUntilBill(bill: BillSchedule, today = new Date()): number {
  return Math.round((nextBillDate(bill, today).getTime() - stripTime(today).getTime()) / 86400000);
}

export function daysUntilBillDay(billDay: number, today = new Date()): number {
  return daysUntilBill({ billDay }, today);
}

// Yearly bills include the year, since the date can be many months away.
export function billDateLabel(bill: BillSchedule, today = new Date()): string {
  const d = nextBillDate(bill, today);
  const label = `${d.getDate()} ${THAI_MONTH_SHORT[d.getMonth()]}`;
  return bill.cycle === "yearly" ? `${label} ${d.getFullYear()}` : label;
}

function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function nextBillAmong<T extends { billDay: number; name: string }>(
  items: T[],
  today = new Date()
): { item: T; daysLeft: number } | null {
  if (items.length === 0) return null;
  let best: { item: T; daysLeft: number } | null = null;
  for (const item of items) {
    const daysLeft = daysUntilBillDay(item.billDay, today);
    if (!best || daysLeft < best.daysLeft) best = { item, daysLeft };
  }
  return best;
}

export const THAI_MONTH_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export function monthLabel(date = new Date()): string {
  return `${THAI_MONTH_SHORT[date.getMonth()]} ${date.getFullYear() + 543}`;
}

export function daysInMonth(date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function firstWeekdayOfMonth(date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
}
