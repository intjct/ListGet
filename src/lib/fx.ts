const CACHE_KEY = "listget:fx:usd-thb";
const TTL_MS = 6 * 60 * 60 * 1000;
const FALLBACK_RATE = 36;

interface Cached {
  rate: number;
  at: number;
}

function readCache(): Cached | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Cached) : null;
  } catch {
    return null;
  }
}

function writeCache(rate: number) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ rate, at: Date.now() }));
  } catch {
    // ignore
  }
}

export async function getUsdToThbRate(): Promise<number> {
  const cached = readCache();
  if (cached && Date.now() - cached.at < TTL_MS) return cached.rate;

  try {
    const { netFetch } = await import("./net");
    const res = await netFetch("https://api.frankfurter.app/latest?from=USD&to=THB");
    if (!res.ok) throw new Error(`fx http ${res.status}`);
    const json = (await res.json()) as { rates?: { THB?: number } };
    const rate = json.rates?.THB;
    if (typeof rate === "number" && rate > 0) {
      writeCache(rate);
      return rate;
    }
    throw new Error("fx missing rate");
  } catch (err) {
    console.error("getUsdToThbRate failed, using fallback", err);
    return cached?.rate ?? FALLBACK_RATE;
  }
}
