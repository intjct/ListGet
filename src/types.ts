export type Shape = "round" | "square" | "wide" | "sharp";
export type Background = "glass" | "solid" | "gradient";
export type ThemeMode = "light" | "dark" | "system";
export type Currency = "THB" | "USD";

export interface Subscription {
  id: string;
  name: string;
  color: string;
  letter: string;
  currency: Currency;
  amount: number;
  billDay: number;
  trialEndDate?: string | null;
  iconDomain?: string | null;
}

export interface PayLaterItem {
  id: string;
  name: string;
  installmentAmount: number;
  totalInstallments: number;
  currentInstallment: number;
  billDay: number;
  endLabel: string;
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
  shape: Shape;
  border: boolean;
  background: Background;
  theme: ThemeMode;
  accent: string;
  opacity: number;
  zoom: number;
  show: SectionVisibility;
  budgetThb: number;
  reminderDaysBefore: number;
  alwaysOnTop: boolean;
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
  shape: "round",
  border: false,
  background: "glass",
  theme: "light",
  accent: ACCENTS[0],
  opacity: 92,
  zoom: 100,
  show: { budget: true, paylater: true, calendar: true, pie: true, stocks: true },
  budgetThb: 3000,
  reminderDaysBefore: 3,
  alwaysOnTop: false,
};
