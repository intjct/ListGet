export function thb(n: number): string {
  return Math.round(n).toLocaleString("th-TH");
}

export function daysUntilBillDay(billDay: number, today = new Date()): number {
  const d = new Date(today.getFullYear(), today.getMonth(), billDay);
  if (d < stripTime(today)) {
    d.setMonth(d.getMonth() + 1);
  }
  const diff = d.getTime() - stripTime(today).getTime();
  return Math.round(diff / 86400000);
}

export function billDateLabel(billDay: number, today = new Date()): string {
  const d = new Date(today.getFullYear(), today.getMonth(), billDay);
  if (d < stripTime(today)) d.setMonth(d.getMonth() + 1);
  return `${d.getDate()} ${THAI_MONTH_SHORT[d.getMonth()]}`;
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
