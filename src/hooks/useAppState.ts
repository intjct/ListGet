import { useCallback, useEffect, useRef, useState } from "react";
import type { AppData, PayLaterItem, Settings, StockTicker, Subscription } from "../types";
import { loadData, saveData, subscribeData } from "../data/persist";
import { getUsdToThbRate } from "../lib/fx";
import { fetchStockQuotes, type StockQuote } from "../lib/stocks";
import { collectDueReminders, ensureNotificationPermission, notifyDueBills } from "../lib/notify";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

const FX_REFRESH_MS = 6 * 60 * 60 * 1000;
const STOCK_REFRESH_MS = 15 * 60 * 1000;
const REMINDER_CHECK_MS = 60 * 60 * 1000;

export function useAppState({ primary }: { primary: boolean }) {
  const [data, setData] = useState<AppData | null>(null);
  const [fxRate, setFxRate] = useState(36);
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const loadedRef = useRef(false);
  const skipSaveRef = useRef(false);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      loadedRef.current = true;
    });
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let cancelled = false;
    subscribeData((incoming) => {
      skipSaveRef.current = true;
      setData(incoming);
    }).then((u) => {
      if (cancelled) u();
      else unsub = u;
    });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  useEffect(() => {
    if (!loadedRef.current || !data) return;
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    saveData(data);
  }, [data]);

  useEffect(() => {
    if (!primary) return;
    let cancelled = false;
    const run = () => getUsdToThbRate().then((r) => !cancelled && setFxRate(r));
    run();
    const t = setInterval(run, FX_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const stockSymbols = data?.stocks.map((s) => s.symbol).join(",") ?? "";
  useEffect(() => {
    if (!primary) return;
    if (!stockSymbols) {
      setQuotes({});
      return;
    }
    let cancelled = false;
    const run = async () => {
      const list = await fetchStockQuotes(stockSymbols.split(","));
      if (!cancelled) setQuotes(Object.fromEntries(list.map((q) => [q.symbol, q])));
    };
    run();
    const t = setInterval(run, STOCK_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [primary, stockSymbols]);

  useEffect(() => {
    if (!primary || !data) return;
    let cancelled = false;
    const check = async () => {
      const granted = await ensureNotificationPermission();
      if (!granted) return;
      const due = collectDueReminders(data.subscriptions, data.paylater, data.settings.reminderDaysBefore);
      const newKeys = await notifyDueBills(due, data.notifiedKeys);
      if (newKeys.length && !cancelled) {
        setData((d) => (d ? { ...d, notifiedKeys: [...d.notifiedKeys, ...newKeys].slice(-300) } : d));
      }
    };
    check();
    const t = setInterval(check, REMINDER_CHECK_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.subscriptions, data?.paylater, data?.settings.reminderDaysBefore]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => (d ? { ...d, settings: { ...d.settings, ...patch } } : d));
  }, []);

  const addSubscription = useCallback((sub: Omit<Subscription, "id">) => {
    setData((d) => (d ? { ...d, subscriptions: [...d.subscriptions, { ...sub, id: uid() }] } : d));
  }, []);

  const updateSubscription = useCallback((id: string, patch: Partial<Subscription>) => {
    setData((d) =>
      d
        ? { ...d, subscriptions: d.subscriptions.map((s) => (s.id === id ? { ...s, ...patch } : s)) }
        : d
    );
  }, []);

  const removeSubscription = useCallback((id: string) => {
    setData((d) => (d ? { ...d, subscriptions: d.subscriptions.filter((s) => s.id !== id) } : d));
  }, []);

  // `ids` is the new on-screen order. Reordering switches the list to manual sorting.
  const reorderSubscriptions = useCallback((ids: string[]) => {
    setData((d) => {
      if (!d) return d;
      const rank = (id: string) => {
        const i = ids.indexOf(id);
        return i < 0 ? ids.length : i;
      };
      return {
        ...d,
        subscriptions: [...d.subscriptions].sort((a, b) => rank(a.id) - rank(b.id)),
        settings: { ...d.settings, sortMode: "manual" },
      };
    });
  }, []);

  const addPaylater = useCallback((item: Omit<PayLaterItem, "id">) => {
    setData((d) => (d ? { ...d, paylater: [...d.paylater, { ...item, id: uid() }] } : d));
  }, []);

  const updatePaylater = useCallback((id: string, patch: Partial<PayLaterItem>) => {
    setData((d) =>
      d ? { ...d, paylater: d.paylater.map((p) => (p.id === id ? { ...p, ...patch } : p)) } : d
    );
  }, []);

  const removePaylater = useCallback((id: string) => {
    setData((d) => (d ? { ...d, paylater: d.paylater.filter((p) => p.id !== id) } : d));
  }, []);

  const addStock = useCallback((symbol: string) => {
    setData((d) => {
      if (!d) return d;
      const sym = symbol.trim().toUpperCase();
      if (!sym || d.stocks.some((s) => s.symbol === sym)) return d;
      return { ...d, stocks: [...d.stocks, { symbol: sym } as StockTicker] };
    });
  }, []);

  const removeStock = useCallback((symbol: string) => {
    setData((d) => (d ? { ...d, stocks: d.stocks.filter((s) => s.symbol !== symbol) } : d));
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    setData(next);
  }, []);

  return {
    data,
    fxRate,
    quotes,
    updateSettings,
    addSubscription,
    updateSubscription,
    removeSubscription,
    reorderSubscriptions,
    addPaylater,
    updatePaylater,
    removePaylater,
    addStock,
    removeStock,
    replaceAll,
  };
}
