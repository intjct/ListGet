export type Corners = "round" | "sharp";
export type Background = "acrylic" | "clear" | "solid";
export type ThemeMode = "light" | "dark" | "system";
export type Currency = "THB" | "USD";

export type BillCycle = "monthly" | "yearly";
export type SortMode = "date" | "manual";

export interface Subscription {
  id: string;
  name: string;
  color: string;
  letter: string;
  currency: Currency;
  amount: number;
  billDay: number;
  /** Missing means monthly. */
  cycle?: BillCycle;
  /** 1-12, yearly bills only. */
  billMonth?: number;
  trialEndDate?: string | null;
  iconDomain?: string | null;
  /** Month ("2026-12") the bill was ticked as paid. Yearly bills only compare the year. */
  paidMonth?: string | null;
}

export interface PayLaterItem {
  id: string;
  name: string;
  installmentAmount: number;
  totalInstallments: number;
  currentInstallment: number;
  billDay: number;
  endLabel: string;
  /** Month ("2026-12") this month's installment was ticked as paid. */
  paidMonth?: string | null;
}

export interface StockTicker {
  symbol: string;
}

export interface SectionVisibility {
  budget: boolean;
  paylater: boolean;
  calendar: boolean;
  pie: boolean;
  stocks: boolean;
}

export interface Settings {
  corners: Corners;
  border: boolean;
  background: Background;
  theme: ThemeMode;
  accent: string;
  opacity: number;
  show: SectionVisibility;
  budgetThb: number;
  reminderDaysBefore: number;
  alwaysOnTop: boolean;
  locked: boolean;
  /** Attach the widget to the desktop so Win+D keeps it visible. */
  onDesktop: boolean;
  /** "manual" keeps the order of the subscriptions array. */
  sortMode: SortMode;
}

export interface AppData {
  subscriptions: Subscription[];
  paylater: PayLaterItem[];
  stocks: StockTicker[];
  settings: Settings;
  notifiedKeys: string[];
}

export const ACCENTS = [
  "#5b5bd6",
  "#e8762b",
  "#1f9d63",
  "#d6409f",
  "#2d9cdb",
  "#222733",
];

export const DEFAULT_SETTINGS: Settings = {
  corners: "round",
  border: false,
  background: "clear",
  theme: "system",
  accent: ACCENTS[0],
  opacity: 92,
  show: { budget: true, paylater: true, calendar: true, pie: true, stocks: true },
  budgetThb: 3000,
  reminderDaysBefore: 3,
  alwaysOnTop: false,
  locked: false,
  onDesktop: false,
  sortMode: "date",
};
