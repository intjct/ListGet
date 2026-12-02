import type { Subscription } from "../types";

// Ticks clear by themselves: monthly bills on the 1st, yearly bills on 1 January.
export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function isPaid(sub: Subscription, today = new Date()): boolean {
  const key = monthKey(today);
  if (sub.cycle === "yearly") return sub.paidMonth?.slice(0, 4) === key.slice(0, 4);
  return sub.paidMonth === key;
}
