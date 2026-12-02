import type { AppData } from "../types";
import { createSeedData } from "./seed";

const STORE_FILE = "listget-data.json";
const DATA_KEY = "appData";
const LOCAL_KEY = "listget:appData";

export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

async function getStore() {
  const { load } = await import("@tauri-apps/plugin-store");
  return load(STORE_FILE, { autoSave: false });
}

export async function loadData(): Promise<AppData> {
  if (isTauri) {
    try {
      const store = await getStore();
      const data = await store.get<AppData>(DATA_KEY);
      if (data) return migrate(data);
    } catch (err) {
      console.error("loadData (tauri store) failed", err);
    }
    const seed = createSeedData();
    await saveData(seed);
    return seed;
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch (err) {
    console.error("loadData (localStorage) failed", err);
  }
  const seed = createSeedData();
  await saveData(seed);
  return seed;
}

const WINDOW_ID = Math.random().toString(36).slice(2);
const SYNC_EVENT = "listget:data";

export async function subscribeData(cb: (d: AppData) => void): Promise<() => void> {
  if (isTauri) {
    const { listen } = await import("@tauri-apps/api/event");
    return listen<{ from: string; data: AppData }>(SYNC_EVENT, (e) => {
      if (e.payload.from !== WINDOW_ID) cb(migrate(e.payload.data));
    });
  }
  const handler = (e: StorageEvent) => {
    if (e.key !== LOCAL_KEY || !e.newValue) return;
    try {
      cb(migrate(JSON.parse(e.newValue)));
    } catch (err) {
      console.error("subscribeData parse failed", err);
    }
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

export async function saveData(data: AppData): Promise<void> {
  if (isTauri) {
    try {
      const store = await getStore();
      await store.set(DATA_KEY, data);
      await store.save();
      const { emit } = await import("@tauri-apps/api/event");
      await emit(SYNC_EVENT, { from: WINDOW_ID, data });
      return;
    } catch (err) {
      console.error("saveData (tauri store) failed", err);
      return;
    }
  }
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("saveData (localStorage) failed", err);
  }
}

function migrate(data: AppData): AppData {
  const seed = createSeedData();
  const { shape, zoom: _zoom, ...saved } = (data.settings ?? {}) as Partial<AppData["settings"]> & {
    shape?: string;
    zoom?: number;
  };
  const savedBg = saved.background as string | undefined;
  const background = savedBg === "solid" || savedBg === "acrylic" ? savedBg : "clear";
  const corners = saved.corners ?? (shape === "sharp" || shape === "square" ? "sharp" : "round");
  return {
    subscriptions: data.subscriptions ?? seed.subscriptions,
    paylater: data.paylater ?? seed.paylater,
    stocks: data.stocks ?? seed.stocks,
    settings: { ...seed.settings, ...saved, background, corners, show: { ...seed.settings.show, ...saved.show } },
    notifiedKeys: data.notifiedKeys ?? [],
  };
}
