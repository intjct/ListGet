import type { PayLaterItem, Subscription } from "../types";

export function subPriceThb(sub: Subscription, fxRate: number): number {
  return sub.currency === "USD" ? sub.amount * fxRate : sub.amount;
}

export function subTotalThb(subs: Subscription[], fxRate: number): number {
  return subs.reduce((a, s) => a + subPriceThb(s, fxRate), 0);
}

export function paylaterTotalThb(items: PayLaterItem[]): number {
  return items.reduce((a, p) => a + p.installmentAmount, 0);
}

export function isTrialActive(trialEndDate?: string | null): boolean {
  if (!trialEndDate) return false;
  return new Date(trialEndDate).getTime() > Date.now();
}

export function trialLabel(trialEndDate: string): string {
  const d = new Date(trialEndDate);
  return `ทดลองฟรี หมด ${d.getDate()}/${d.getMonth() + 1}`;
}
