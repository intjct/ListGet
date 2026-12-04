import { isTauri } from "../data/persist";
import { daysUntilBill, daysUntilBillDay, nextBillDate } from "./format";
import { isPaid, isPlDone, isPlPaid } from "./paid";
import type { PayLaterItem, Subscription } from "../types";

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!isTauri) return "Notification" in window && Notification.permission === "granted";

  const { isPermissionGranted, requestPermission } = await import("@tauri-apps/plugin-notification");
  let granted = await isPermissionGranted();
  if (!granted) {
    const result = await requestPermission();
    granted = result === "granted";
  }
  return granted;
}

async function sendNotification(title: string, body: string) {
  if (isTauri) {
    const { sendNotification: send } = await import("@tauri-apps/plugin-notification");
    send({ title, body });
  } else if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

export interface ReminderBill {
  key: string;
  name: string;
  amountLabel: string;
  daysLeft: number;
}

export function collectDueReminders(
  subscriptions: Subscription[],
  paylater: PayLaterItem[],
  reminderDaysBefore: number,
  today = new Date()
): ReminderBill[] {
  const bills: ReminderBill[] = [];

  for (const s of subscriptions) {
    const daysLeft = daysUntilBill(s, today);
    if (daysLeft <= reminderDaysBefore && !isPaid(s, nextBillDate(s, today))) {
      bills.push({
        key: `sub-${s.id}`,
        name: s.name,
        amountLabel: s.currency === "USD" ? `$${s.amount}` : `฿${s.amount}`,
        daysLeft,
      });
    }
  }

  for (const p of paylater) {
    const daysLeft = daysUntilBillDay(p.billDay, today);
    if (daysLeft <= reminderDaysBefore && !isPlDone(p) && !isPlPaid(p, nextBillDate(p, today))) {
      bills.push({
        key: `pl-${p.id}`,
        name: p.name,
        amountLabel: `฿${p.installmentAmount}`,
        daysLeft,
      });
    }
  }

  return bills;
}

export async function notifyDueBills(bills: ReminderBill[], alreadyNotified: string[]): Promise<string[]> {
  const todayStr = new Date().toISOString().slice(0, 10);
  const newlyNotified: string[] = [];

  for (const bill of bills) {
    const notifyKey = `${bill.key}-${todayStr}`;
    if (alreadyNotified.includes(notifyKey)) continue;

    const when = bill.daysLeft <= 0 ? "วันนี้" : `อีก ${bill.daysLeft} วัน`;
    await sendNotification("ListGet - ใกล้ถึงวันตัดบิล", `${bill.name} ${bill.amountLabel} ตัดบิล${when}`);
    newlyNotified.push(notifyKey);
  }

  return newlyNotified;
}
