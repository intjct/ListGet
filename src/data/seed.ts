import type { AppData } from "../types";
import { DEFAULT_SETTINGS } from "../types";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function createSeedData(): AppData {
  return {
    subscriptions: [
      { id: uid(), name: "Netflix", color: "#e50914", letter: "N", currency: "THB", amount: 419, billDay: 5, iconDomain: "netflix.com" },
      { id: uid(), name: "Spotify", color: "#1db954", letter: "S", currency: "THB", amount: 129, billDay: 12, iconDomain: "spotify.com" },
      { id: uid(), name: "YouTube Premium", color: "#ff3b30", letter: "Y", currency: "THB", amount: 159, billDay: 18, iconDomain: "youtube.com" },
      { id: uid(), name: "ChatGPT Plus", color: "#10a37f", letter: "C", currency: "USD", amount: 20, billDay: 25, trialEndDate: null, iconDomain: "openai.com" },
      { id: uid(), name: "iCloud+", color: "#3b82f6", letter: "i", currency: "THB", amount: 35, billDay: 28, iconDomain: "icloud.com" },
      { id: uid(), name: "Disney+", color: "#2a3f9d", letter: "D", currency: "THB", amount: 99, billDay: 30, iconDomain: "disneyplus.com" },
    ],
    paylater: [
      { id: uid(), name: "หูฟังไร้สาย", installmentAmount: 650, totalInstallments: 6, currentInstallment: 3, billDay: 10, endLabel: "ก.พ. 2027" },
      { id: uid(), name: "พัดลมตั้งโต๊ะ", installmentAmount: 375, totalInstallments: 4, currentInstallment: 2, billDay: 20, endLabel: "มี.ค. 2027" },
    ],
    stocks: [{ symbol: "AAPL" }, { symbol: "NVDA" }, { symbol: "MSFT" }, { symbol: "TSLA" }],
    settings: DEFAULT_SETTINGS,
    notifiedKeys: [],
  };
}
