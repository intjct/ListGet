import type { PayLaterItem, Subscription } from "../types";
import { isPlActive } from "./paid";

export function subPriceThb(sub: Subscription, fxRate: number): number {
  return sub.currency === "USD" ? sub.amount * fxRate : sub.amount;
}

// A yearly bill counts in full, and only in the month it is charged.
export function dueThisMonth(sub: Subscription, today = new Date()): boolean {
  return sub.cycle !== "yearly" || sub.billMonth === today.getMonth() + 1;
}

export function subTotalThb(subs: Subscription[], fxRate: number, today = new Date()): number {
  return subs.filter((s) => dueThisMonth(s, today)).reduce((a, s) => a + subPriceThb(s, fxRate), 0);
}

export function paylaterTotalThb(items: PayLaterItem[], today = new Date()): number {
  return items.filter((p) => isPlActive(p, today)).reduce((a, p) => a + p.installmentAmount, 0);
}

export function isTrialActive(trialEndDate?: string | null): boolean {
  if (!trialEndDate) return false;
  return new Date(trialEndDate).getTime() > Date.now();
}

export function trialLabel(trialEndDate: string): string {
  const d = new Date(trialEndDate);
  return `ทดลองฟรี หมด ${d.getDate()}/${d.getMonth() + 1}`;
}
