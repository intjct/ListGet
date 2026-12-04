import type { PayLaterItem, Subscription } from "../types";

// Ticks clear by themselves: monthly bills on the 1st, yearly bills on 1 January.
export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function isPaid(sub: Subscription, today = new Date()): boolean {
  const key = monthKey(today);
  if (sub.cycle === "yearly") return sub.paidMonth?.slice(0, 4) === key.slice(0, 4);
  return sub.paidMonth === key;
}

export function isPlPaid(item: PayLaterItem, today = new Date()): boolean {
  return item.paidMonth === monthKey(today);
}

export function isPlDone(item: PayLaterItem): boolean {
  return item.currentInstallment >= item.totalInstallments;
}

// A finished plan still counts in the month its last installment was paid.
export function isPlActive(item: PayLaterItem, today = new Date()): boolean {
  return !isPlDone(item) || isPlPaid(item, today);
}

/** Ticking counts one more installment as paid; unticking takes it back. */
export function togglePlPaid(item: PayLaterItem, today = new Date()): Partial<PayLaterItem> {
  if (isPlPaid(item, today)) {
    return { paidMonth: null, currentInstallment: Math.max(0, item.currentInstallment - 1) };
  }
  if (isPlDone(item)) return {};
  return { paidMonth: monthKey(today), currentInstallment: item.currentInstallment + 1 };
}
