import type { Subscription } from "../types";

// "Paid" is remembered per calendar month, so every tick clears by itself on the 1st.
export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function isPaid(sub: Subscription, today = new Date()): boolean {
  return sub.paidMonth === monthKey(today);
}
