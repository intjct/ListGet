export interface StockQuote {
  symbol: string;
  price: number;
  changePct: number;
  history: number[];
  ok: boolean;
}

function parseCsv(text: string): { date: string; close: number }[] {
  const lines = text.trim().split("\n").slice(1);
  const rows: { date: string; close: number }[] = [];
  for (const line of lines) {
    const cols = line.split(",");
    if (cols.length < 5) continue;
    const close = Number(cols[4]);
    if (Number.isFinite(close)) rows.push({ date: cols[0], close });
  }
  return rows;
}

export async function fetchStockQuote(symbol: string): Promise<StockQuote> {
  const { netFetch } = await import("./net");
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(symbol.toLowerCase())}.us&i=d`;
  try {
    const res = await netFetch(url);
    if (!res.ok) throw new Error(`stocks http ${res.status}`);
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length < 2) throw new Error("not enough history");

    const recent = rows.slice(-10);
    const last = recent[recent.length - 1].close;
    const prev = recent[recent.length - 2].close;
    const changePct = ((last - prev) / prev) * 100;

    return {
      symbol: symbol.toUpperCase(),
      price: last,
      changePct,
      history: recent.map((r) => r.close),
      ok: true,
    };
  } catch (err) {
    console.error(`fetchStockQuote(${symbol}) failed`, err);
    return { symbol: symbol.toUpperCase(), price: 0, changePct: 0, history: [], ok: false };
  }
}

export async function fetchStockQuotes(symbols: string[]): Promise<StockQuote[]> {
  return Promise.all(symbols.map(fetchStockQuote));
}
